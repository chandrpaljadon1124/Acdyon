import { IngestionConfig, TelemetryLog, ScrapedJob, ChaosSimState } from './types';
import { getRotatedHeaders } from './headersPool';
import { CircuitBreaker } from './circuitBreaker';
import { ResilientParser } from './resilientParser';
import { fetchRemotiveJobs, fetchJobicyJobs, generateSandboxPayload } from './sandboxFeed';

export class StealthFetcher {
  private circuitBreaker = new CircuitBreaker();
  private parser = new ResilientParser();

  /**
   * Helper function to generate a random delay (jitter) to mimic human/natural request distributions
   */
  private async applyJitter(minMs: number, maxMs: number): Promise<number> {
    const jitter = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
    await new Promise(resolve => setTimeout(resolve, jitter));
    return jitter;
  }

  public getCircuitBreakerStatus() {
    return this.circuitBreaker.getStatus();
  }

  public resetCircuitBreaker() {
    this.circuitBreaker.reset();
  }

  /**
   * Execute single ingestion cycle with telemetry reporting
   */
  public async executeScrape(
    config: IngestionConfig,
    chaosState: ChaosSimState,
    onLog: (log: TelemetryLog) => void
  ): Promise<{ jobs: ScrapedJob[]; success: boolean }> {
    const logId = () => `log-${Math.random().toString(36).substring(2, 9)}`;
    const now = () => new Date().toLocaleTimeString();

    // 1. Check Circuit Breaker State
    const cbCheck = this.circuitBreaker.canExecute();
    if (!cbCheck.allowed) {
      onLog({
        id: logId(),
        timestamp: now(),
        level: 'warn',
        source: config.sourceKey.toUpperCase(),
        message: `Circuit Breaker TRIP ACTIVE: Pausing requests for ${Math.ceil(cbCheck.waitTimeMs / 1000)}s backoff period.`,
        details: { statusCode: 429 }
      });
      return { jobs: [], success: false };
    }

    // 2. Apply Stealth Request Pacing & Jitter
    onLog({
      id: logId(),
      timestamp: now(),
      level: 'stealth',
      source: config.sourceKey.toUpperCase(),
      message: `Applying Gaussian Request Jitter (${config.pacingMinMs}ms - ${config.pacingMaxMs}ms)...`
    });

    const jitterDuration = await this.applyJitter(config.pacingMinMs, config.pacingMaxMs);

    // 3. Acquire Rotated Modern Client Hints & User-Agent Profile
    const { headers, profile } = getRotatedHeaders(config.rotateHeaders);

    onLog({
      id: logId(),
      timestamp: now(),
      level: 'info',
      source: config.sourceKey.toUpperCase(),
      message: `Mounted Browser Profile: ${profile.name}`,
      details: {
        userAgent: profile.userAgent,
        secChUa: profile.secChUa || 'N/A (Firefox Signature)',
        jitterMs: jitterDuration
      }
    });

    try {
      // 4. Ingest based on selected target source
      let jobs: ScrapedJob[] = [];
      let rawText = '';
      let statusCode = 200;

      if (config.sourceKey === 'remotive') {
        const res = await fetchRemotiveJobs();
        jobs = res.jobs;
        rawText = res.rawText;
        statusCode = res.status;
      } else if (config.sourceKey === 'jobicy') {
        const res = await fetchJobicyJobs();
        jobs = res.jobs;
        rawText = res.rawText;
        statusCode = res.status;
      } else {
        // Sandbox Source (With Chaos Testing Support)
        const sandboxRes = generateSandboxPayload(chaosState);
        statusCode = sandboxRes.status;
        rawText = sandboxRes.html;

        if (statusCode !== 200) {
          throw { statusCode, message: sandboxRes.statusText };
        }

        // Parse HTML using ResilientParser
        const parseRes = this.parser.parseHtml(sandboxRes.html, 'Controlled Sandbox', chaosState.forceDomMutation);
        jobs = parseRes.jobs;

        onLog({
          id: logId(),
          timestamp: now(),
          level: parseRes.tierUsed.includes('Tier 2') ? 'warn' : 'success',
          source: 'SANDBOX',
          message: `Parsing Complete via ${parseRes.tierUsed}. Quarantined: ${parseRes.quarantinedCount}`,
          details: { strategy: parseRes.tierUsed, payloadSize: `${rawText.length} bytes` }
        });
      }

      // Record Circuit Breaker Success
      this.circuitBreaker.recordSuccess();

      onLog({
        id: logId(),
        timestamp: now(),
        level: 'success',
        source: config.sourceKey.toUpperCase(),
        message: `Successfully ingested ${jobs.length} valid job listings!`,
        details: { statusCode: 200, payloadSize: `${rawText.length} bytes` }
      });

      return { jobs, success: true };

    } catch (err: any) {
      const code = err.statusCode || 500;
      const failureDecision = this.circuitBreaker.recordFailure(code);

      onLog({
        id: logId(),
        timestamp: now(),
        level: 'error',
        source: config.sourceKey.toUpperCase(),
        message: `HTTP ${code} Error Detected: ${err.message || 'Source blocked or failed'}. Action: ${failureDecision.action} (${Math.round(failureDecision.backoffDelay)}ms backoff)`,
        details: { statusCode: code, retryCount: this.circuitBreaker.getStatus().consecutiveFailures }
      });

      if (failureDecision.action === 'SWITCH_SOURCE') {
        onLog({
          id: logId(),
          timestamp: now(),
          level: 'warn',
          source: 'FALLBACK ROUTER',
          message: `Circuit Breaker TRIPPED! Automatically routing future traffic to Secondary Resilient Sandbox Fallback.`
        });
      }

      return { jobs: [], success: false };
    }
  }
}
