/**
 * Circuit Breaker & Rate Pacing Engine
 * 
 * WHY THIS IS EASY TO EXPLAIN IN AN INTERVIEW:
 * When a target website rate-limits (HTTP 429) or blocks an IP (HTTP 403), naive scrapers
 * retry immediately in a loop, getting banned permanently.
 * 
 * Our Circuit Breaker manages 3 states:
 * 1. CLOSED (Normal): Scraping proceeds with randomized request pacing (jitter).
 * 2. OPEN (Tripped): Rate limit or block detected. Requests are frozen for backoff Period (e.g. 3s - 10s).
 * 3. HALF_OPEN (Trial): One request sent with fresh rotated headers to test if block has cleared.
 */

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerStatus {
  state: CircuitState;
  consecutiveFailures: number;
  lastFailureTime: number | null;
  backoffMs: number;
  activeSource: string;
  fallbackSourceActive: boolean;
}

export class CircuitBreaker {
  private failureThreshold: number = 2; // Trip after 2 consecutive 429/403 errors
  private baseBackoffMs: number = 3000;  // 3s base backoff
  private maxBackoffMs: number = 15000;  // 15s max backoff
  
  private consecutiveFailures: number = 0;
  private state: CircuitState = 'CLOSED';
  private lastFailureTime: number | null = null;
  private backoffMs: number = 3000;
  private activeSource: string = 'Primary Target';
  private fallbackActive: boolean = false;

  public getStatus(): CircuitBreakerStatus {
    return {
      state: this.state,
      consecutiveFailures: this.consecutiveFailures,
      lastFailureTime: this.lastFailureTime,
      backoffMs: this.backoffMs,
      activeSource: this.activeSource,
      fallbackSourceActive: this.fallbackActive
    };
  }

  public recordSuccess(): void {
    this.consecutiveFailures = 0;
    if (this.state === 'HALF_OPEN') {
      this.state = 'CLOSED';
      this.backoffMs = this.baseBackoffMs;
    }
  }

  public recordFailure(statusCode: number): { action: 'BACKOFF' | 'SWITCH_SOURCE' | 'PAUSE'; backoffDelay: number } {
    this.consecutiveFailures += 1;
    this.lastFailureTime = Date.now();

    // Calculate exponential backoff with jitter
    this.backoffMs = Math.min(
      this.maxBackoffMs,
      this.baseBackoffMs * Math.pow(2, this.consecutiveFailures - 1) + Math.random() * 500
    );

    if (this.consecutiveFailures >= this.failureThreshold) {
      this.state = 'OPEN';
      this.fallbackActive = true;
      this.activeSource = 'Secondary Resilient Fallback Feed';
      return {
        action: 'SWITCH_SOURCE',
        backoffDelay: this.backoffMs
      };
    }

    return {
      action: 'BACKOFF',
      backoffDelay: this.backoffMs
    };
  }

  public canExecute(): { allowed: boolean; waitTimeMs: number } {
    if (this.state === 'CLOSED') {
      return { allowed: true, waitTimeMs: 0 };
    }

    if (this.state === 'OPEN') {
      const elapsed = Date.now() - (this.lastFailureTime || 0);
      if (elapsed >= this.backoffMs) {
        this.state = 'HALF_OPEN';
        return { allowed: true, waitTimeMs: 0 };
      }
      return { allowed: false, waitTimeMs: this.backoffMs - elapsed };
    }

    // HALF_OPEN allows single trial
    return { allowed: true, waitTimeMs: 0 };
  }

  public reset(): void {
    this.consecutiveFailures = 0;
    this.state = 'CLOSED';
    this.lastFailureTime = null;
    this.backoffMs = this.baseBackoffMs;
    this.activeSource = 'Primary Target';
    this.fallbackActive = false;
  }
}
