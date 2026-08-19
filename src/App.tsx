import { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ControlConsole } from './components/ControlConsole';
import { ChaosSimulator } from './components/ChaosSimulator';
import { LiveLogViewer } from './components/LiveLogViewer';
import { DetectionMatrix } from './components/DetectionMatrix';
import { JobsExplorer } from './components/JobsExplorer';
import { DecisionsModal } from './components/DecisionsModal';

import { StealthFetcher } from './engine/stealthFetcher';
import { IngestionConfig, TelemetryLog, ScrapedJob, ChaosSimState } from './engine/types';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isDecisionsOpen, setIsDecisionsOpen] = useState(false);

  // Engine Config State
  const [config, setConfig] = useState<IngestionConfig>({
    sourceKey: 'sandbox',
    pacingMinMs: 800,
    pacingMaxMs: 1800,
    rotateHeaders: true,
    enableCircuitBreaker: true,
    useFallbackSelectors: true
  });

  // Chaos Simulator State
  const [chaosState, setChaosState] = useState<ChaosSimState>({
    forceRateLimit: false,
    forceDomMutation: false,
    forceIpBlock: false,
    forceEmptyPayload: false
  });

  // Engine Data & Telemetry Logs State
  const [logs, setLogs] = useState<TelemetryLog[]>([]);
  const [jobs, setJobs] = useState<ScrapedJob[]>([]);
  const [isScraping, setIsScraping] = useState(false);

  // Stealth Fetcher Ref Instance
  const fetcherRef = useRef(new StealthFetcher());

  // Toggle Dark / Light Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Add Telemetry Log Helper
  const addLog = (log: TelemetryLog) => {
    setLogs(prev => [...prev.slice(-150), log]); // Keep max 150 entries for memory efficiency
  };

  // Execute Single Scrape Cycle
  const handleRunScrape = async () => {
    setIsScraping(true);
    const result = await fetcherRef.current.executeScrape(config, chaosState, addLog);
    if (result.success && result.jobs.length > 0) {
      setJobs(prev => {
        // Merge & deduplicate by job id
        const existingIds = new Set(prev.map(j => j.id));
        const newUnique = result.jobs.filter(j => !existingIds.has(j.id));
        return [...newUnique, ...prev];
      });
    }
    setIsScraping(false);
  };

  // Auto Scrape loop when continuous scraping is triggered
  useEffect(() => {
    let timer: any;
    if (isScraping) {
      timer = setTimeout(async () => {
        const result = await fetcherRef.current.executeScrape(config, chaosState, addLog);
        if (result.success && result.jobs.length > 0) {
          setJobs(prev => {
            const existingIds = new Set(prev.map(j => j.id));
            const newUnique = result.jobs.filter(j => !existingIds.has(j.id));
            return [...newUnique, ...prev];
          });
        }
      }, config.pacingMaxMs + 200);
    }
    return () => clearTimeout(timer);
  }, [isScraping, config, chaosState]);

  const handleResetChaos = () => {
    setChaosState({
      forceRateLimit: false,
      forceDomMutation: false,
      forceIpBlock: false,
      forceEmptyPayload: false
    });
    fetcherRef.current.resetCircuitBreaker();
    addLog({
      id: `reset-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      source: 'ENGINE',
      message: 'Chaos Simulator scenarios reset. Circuit Breaker state cleared to CLOSED.'
    });
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const cbStatus = fetcherRef.current.getCircuitBreakerStatus();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      
      {/* Header */}
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        cbStatus={cbStatus}
        jobCount={jobs.length}
        openDecisionsModal={() => setIsDecisionsOpen(true)}
      />

      {/* Main Dashboard Layout */}
      <main style={{ flex: 1, maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Intro Hero Section */}
        <section className="glass-panel" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(6,182,212,0.06), rgba(139,92,246,0.06))', borderColor: 'rgba(6,182,212,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span className="badge badge-cyan">ACDYON ENGINEERING CHALLENGE</span>
                <span className="badge badge-emerald">PART 1: SCRAPER & RESILIENCE</span>
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '8px' }}>
                Adaptive Proxy & Heuristic Selector Ingestion Engine
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '850px', lineHeight: '1.5' }}>
                Engineered to demonstrate stealth anti-bot evasion (rotational Client-Hints, Gaussian pacing jitter) and 3-tier fallback parsing (JSON-LD <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>→</span> Fuzzy Selectors <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>→</span> Semantic Heuristics). Test live feeds or trigger chaos scenarios below.
              </p>
            </div>
            
            <button className="btn btn-primary" onClick={() => setIsDecisionsOpen(true)} id="hero-read-decisions-btn">
              <span>Read 1-Page DECISIONS.md</span>
            </button>
          </div>
        </section>

        {/* Top Control Grid: Console & Logs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', alignItems: 'start' }}>
          
          {/* Column 1: Controls & Chaos Tester */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <ControlConsole
              config={config}
              setConfig={setConfig}
              isScraping={isScraping}
              onStartScrape={handleRunScrape}
              onStopScrape={() => setIsScraping(false)}
              onClearLogs={handleClearLogs}
            />

            <ChaosSimulator
              chaosState={chaosState}
              setChaosState={setChaosState}
              onResetChaos={handleResetChaos}
            />
          </div>

          {/* Column 2: Streaming Console */}
          <div>
            <LiveLogViewer logs={logs} />
          </div>

        </div>

        {/* Section: Detection Surface Matrix */}
        <section>
          <DetectionMatrix />
        </section>

        {/* Section: Extracted Job Feed Explorer */}
        <section>
          <JobsExplorer jobs={jobs} />
        </section>

      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '20px', textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        Acdyon Technologies Engineering Challenge Submission • Part 1 Stealth Ingestion Engine • All ToS Guardrails Respected
      </footer>

      {/* DECISIONS.md Modal */}
      <DecisionsModal
        isOpen={isDecisionsOpen}
        onClose={() => setIsDecisionsOpen(false)}
      />

    </div>
  );
}
