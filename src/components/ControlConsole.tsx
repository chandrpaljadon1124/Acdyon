import React from 'react';
import { Play, Pause, RefreshCw, Sliders, Shield, Globe } from 'lucide-react';
import { IngestionConfig } from '../engine/types';

interface ControlConsoleProps {
  config: IngestionConfig;
  setConfig: React.Dispatch<React.SetStateAction<IngestionConfig>>;
  isScraping: boolean;
  onStartScrape: () => void;
  onStopScrape: () => void;
  onClearLogs: () => void;
}

export const ControlConsole: React.FC<ControlConsoleProps> = ({
  config,
  setConfig,
  isScraping,
  onStartScrape,
  onStopScrape,
  onClearLogs
}) => {
  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sliders size={18} style={{ color: 'var(--accent-cyan)' }} />
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Ingestion Controls</h2>
        </div>

        {/* Action Triggers */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!isScraping ? (
            <button className="btn btn-primary" onClick={onStartScrape} id="start-scrape-btn">
              <Play size={16} />
              <span>Execute Ingestion</span>
            </button>
          ) : (
            <button className="btn btn-danger" onClick={onStopScrape} id="stop-scrape-btn">
              <Pause size={16} />
              <span>Pause Ingestion</span>
            </button>
          )}

          <button className="btn btn-secondary" onClick={onClearLogs} title="Clear telemetry logs">
            <RefreshCw size={15} />
            <span>Reset Logs</span>
          </button>
        </div>
      </div>

      {/* Target Source Selector */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Target Ingestion Source
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
          
          <button
            type="button"
            onClick={() => setConfig(prev => ({ ...prev, sourceKey: 'sandbox' }))}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: config.sourceKey === 'sandbox' ? '1.5px solid var(--accent-cyan)' : '1px solid var(--border-color)',
              background: config.sourceKey === 'sandbox' ? 'rgba(6, 182, 212, 0.1)' : 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left'
            }}
          >
            <Shield size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Controlled Sandbox</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Low-Risk / Chaos Testing</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setConfig(prev => ({ ...prev, sourceKey: 'remotive' }))}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: config.sourceKey === 'remotive' ? '1.5px solid var(--accent-emerald)' : '1px solid var(--border-color)',
              background: config.sourceKey === 'remotive' ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left'
            }}
          >
            <Globe size={18} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Remotive Jobs API</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Live Public Feed</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setConfig(prev => ({ ...prev, sourceKey: 'jobicy' }))}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: config.sourceKey === 'jobicy' ? '1.5px solid var(--accent-violet)' : '1px solid var(--border-color)',
              background: config.sourceKey === 'jobicy' ? 'rgba(139, 92, 246, 0.1)' : 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left'
            }}
          >
            <Globe size={18} style={{ color: 'var(--accent-violet)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Jobicy Remote API</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Live Public Feed</div>
            </div>
          </button>

        </div>
      </div>

      {/* Pacing & Header Rotation Toggles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', background: 'var(--bg-secondary)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        
        {/* Pacing Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Request Jitter Window:</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{config.pacingMinMs}ms - {config.pacingMaxMs}ms</span>
          </div>
          <input
            type="range"
            min="400"
            max="3000"
            step="100"
            value={config.pacingMaxMs}
            onChange={(e) => setConfig(prev => ({ ...prev, pacingMaxMs: Number(e.target.value) }))}
            style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
          />
        </div>

        {/* Rotated Client Hints Checkbox */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Header Profile Rotation</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rotates Sec-Ch-Ua & User-Agents</div>
          </div>
          <input
            type="checkbox"
            checked={config.rotateHeaders}
            onChange={(e) => setConfig(prev => ({ ...prev, rotateHeaders: e.target.checked }))}
            style={{ width: '18px', height: '18px', accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
          />
        </div>

      </div>

    </div>
  );
};
