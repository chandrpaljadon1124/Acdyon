export interface ScrapedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Contract' | 'Remote' | 'Part-time';
  salary?: string;
  url: string;
  postedDate: string;
  source: string;
  parsingStrategyUsed: 'JSON-LD (Tier 0)' | 'Fuzzy CSS Selector (Tier 1)' | 'Heuristic DOM Fallback (Tier 2)' | 'API Feed Direct';
  tags: string[];
  descriptionSnippet: string;
}

export interface IngestionConfig {
  sourceKey: 'remoteok' | 'remotive' | 'jobicy' | 'sandbox';
  pacingMinMs: number;
  pacingMaxMs: number;
  rotateHeaders: boolean;
  enableCircuitBreaker: boolean;
  useFallbackSelectors: boolean;
}

export type LogLevel = 'info' | 'warn' | 'error' | 'success' | 'stealth';

export interface TelemetryLog {
  id: string;
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
  details?: {
    userAgent?: string;
    secChUa?: string;
    jitterMs?: number;
    statusCode?: number;
    strategy?: string;
    retryCount?: number;
    payloadSize?: string;
  };
}

export interface ChaosSimState {
  forceRateLimit: boolean;    // Simulates HTTP 429
  forceDomMutation: boolean;  // Simulates HTML structure breaking overnight
  forceIpBlock: boolean;      // Simulates HTTP 403 / Cloudflare challenge
  forceEmptyPayload: boolean; // Simulates empty 200 OK responses
}

export interface SystemStats {
  totalRequests: number;
  successfulIngestion: number;
  blockedPrevented: number;
  fallbacksTriggered: number;
  quarantinedPayloads: number;
  avgJitterMs: number;
}
