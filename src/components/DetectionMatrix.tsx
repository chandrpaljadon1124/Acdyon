import React, { useState } from 'react';
import { Fingerprint, Clock, ShieldCheck, Server, ChevronDown, ChevronUp } from 'lucide-react';

export const DetectionMatrix: React.FC = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const matrices = [
    {
      icon: <Fingerprint size={20} style={{ color: 'var(--accent-cyan)' }} />,
      title: 'Header & Client Hint Signatures',
      summary: 'Naive fetch/axios calls omit mandatory Sec-Fetch-* & Sec-Ch-Ua headers.',
      threat: 'Cloudflare / Akamai WAF inspects HTTP/2 headers. Node.js default headers missing Sec-Ch-Ua immediately trigger bot challenges.',
      solution: 'Our engine mounts complete Chrome 124 Client-Hint matrices (Sec-Ch-Ua, Sec-Ch-Ua-Mobile, Sec-Ch-Ua-Platform, Referer) matching realistic OS signatures.'
    },
    {
      icon: <Clock size={20} style={{ color: 'var(--accent-emerald)' }} />,
      title: 'Request Timing & Frequency Distribution',
      summary: 'Fixed scraping frequencies (e.g. exactly 1.0s) create obvious spectral spikes.',
      threat: 'Behavioral analysis tools plot inter-request deltas. Uniform spacing reveals non-human automated scrapers instantly.',
      solution: 'We inject Gaussian request pacing jitter (800ms – 2500ms) with randomized micro-pauses between requests.'
    },
    {
      icon: <Server size={20} style={{ color: 'var(--accent-amber)' }} />,
      title: 'Headless Browser Fingerprinting Leakage',
      summary: 'Puppeteer/Playwright leak navigator.webdriver=true and CDP debug ports.',
      threat: 'Headless Chrome has distinct WebGL rendering artifacts, missing audio codecs, and unmasked Chrome DevTools Protocol listeners.',
      solution: 'We reject heavy headless browsers altogether. We use a lightweight, ultra-fast Stealth HTTP parser with 10x throughput and 1/50th memory usage.'
    },
    {
      icon: <ShieldCheck size={20} style={{ color: 'var(--accent-violet)' }} />,
      title: 'IP Reputation & Rate Pacing (Circuit Breaker)',
      summary: 'Burst requests from datacenter IPs get rate-limited (HTTP 429).',
      threat: 'Spamming retries during a 429 response results in permanent IP bans.',
      solution: 'Our Circuit Breaker auto-trips on 429/403 errors, freezing requests for exponential backoff periods ($3s \\rightarrow 6s \\rightarrow 12s$) and switching source routes.'
    }
  ];

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Fingerprint size={18} style={{ color: 'var(--accent-cyan)' }} />
          <span>Detection Surface & Defense Matrix</span>
        </h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          Detailed technical breakdown of how our engine bypasses automated anti-bot detection vectors
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
        {matrices.map((item, idx) => {
          const isExpanded = expandedIndex === idx;
          return (
            <div
              key={idx}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onClick={() => setExpandedIndex(isExpanded ? null : idx)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {item.icon}
                  <div>
                    <h3 style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.title}</h3>
                  </div>
                </div>
                {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
              </div>

              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                {item.summary}
              </p>

              {isExpanded && (
                <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--accent-rose)' }}>Threat: </span>
                    <span style={{ color: 'var(--text-primary)' }}>{item.threat}</span>
                  </div>
                  <div>
                    <span style={{ fontWeight: 700, color: 'var(--accent-emerald)' }}>Engine Mitigation: </span>
                    <span style={{ color: 'var(--text-primary)' }}>{item.solution}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
