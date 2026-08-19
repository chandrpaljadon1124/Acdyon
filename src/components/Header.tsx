import React from 'react';
import { ShieldCheck, ShieldAlert, Cpu, FileText, Sun, Moon, Zap } from 'lucide-react';
import { CircuitBreakerStatus } from '../engine/circuitBreaker';

interface HeaderProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  cbStatus: CircuitBreakerStatus;
  jobCount: number;
  openDecisionsModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  toggleTheme,
  cbStatus,
  jobCount,
  openDecisionsModal
}) => {
  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '14px 24px', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Brand & Track Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)' }}>
            <Zap size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                Acdyon <span style={{ color: 'var(--accent-cyan)' }}>StealthInflow</span>
              </h1>
              <span className="badge badge-cyan">PART 1 ENGINE</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Resilient Job Ingestion & Anti-Bot Defense Visualizer
            </p>
          </div>
        </div>

        {/* Live Telemetry Pill & Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          
          {/* Circuit Breaker Health Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
            {cbStatus.state === 'CLOSED' ? (
              <>
                <span className="status-dot status-dot-active"></span>
                <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
                <span style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>Engine Normal</span>
              </>
            ) : (
              <>
                <span className="status-dot status-dot-warning"></span>
                <ShieldAlert size={16} style={{ color: 'var(--accent-amber)' }} />
                <span style={{ fontWeight: 600, color: 'var(--accent-amber)' }}>Circuit Tripped ({cbStatus.state})</span>
              </>
            )}
          </div>

          {/* Extracted Counter Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
            <Cpu size={15} style={{ color: 'var(--accent-cyan)' }} />
            <span style={{ color: 'var(--text-muted)' }}>Jobs:</span>
            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{jobCount}</span>
          </div>

          {/* DECISIONS.md Modal Trigger */}
          <button 
            className="btn btn-secondary" 
            onClick={openDecisionsModal}
            id="decisions-doc-btn"
            title="Read 1-page DECISIONS.md design document"
          >
            <FileText size={16} style={{ color: 'var(--accent-cyan)' }} />
            <span>DECISIONS.md</span>
          </button>

          {/* Theme Toggle Button */}
          <button 
            className="btn btn-secondary" 
            onClick={toggleTheme}
            id="theme-toggle-btn"
            style={{ padding: '8px' }}
            title="Toggle Light / Dark Mode"
          >
            {theme === 'dark' ? <Sun size={18} style={{ color: 'var(--accent-amber)' }} /> : <Moon size={18} style={{ color: 'var(--accent-violet)' }} />}
          </button>

        </div>

      </div>
    </header>
  );
};
