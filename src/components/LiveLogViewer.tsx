import React, { useEffect, useRef } from 'react';
import { Terminal, Shield, AlertTriangle, CheckCircle, Info, Radio } from 'lucide-react';
import { TelemetryLog } from '../engine/types';

interface LiveLogViewerProps {
  logs: TelemetryLog[];
}

export const LiveLogViewer: React.FC<LiveLogViewerProps> = ({ logs }) => {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLogBadge = (level: TelemetryLog['level']) => {
    switch (level) {
      case 'stealth':
        return <span className="badge badge-violet"><Radio size={12} /> STEALTH</span>;
      case 'info':
        return <span className="badge badge-cyan"><Info size={12} /> INFO</span>;
      case 'warn':
        return <span className="badge badge-amber"><AlertTriangle size={12} /> WARN</span>;
      case 'error':
        return <span className="badge badge-rose"><AlertTriangle size={12} /> ERROR</span>;
      case 'success':
        return <span className="badge badge-emerald"><CheckCircle size={12} /> SUCCESS</span>;
      default:
        return null;
    }
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '380px' }}>
      {/* Console Header */}
      <div style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Terminal size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>LIVE TELEMETRY STREAM</span>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {logs.length} EVENTS RECORDED
        </span>
      </div>

      {/* Console Body */}
      <div style={{ flex: 1, padding: '12px 16px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', background: '#070a0f', color: '#e2e8f0' }}>
        {logs.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
            Ready. Click "Execute Ingestion" or select a Chaos Scenario to begin telemetry streaming.
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} style={{ marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px dashed rgba(255, 255, 255, 0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                <span style={{ color: '#64748b' }}>[{log.timestamp}]</span>
                {getLogBadge(log.level)}
                <span style={{ color: '#38bdf8', fontWeight: 600 }}>[{log.source}]</span>
              </div>
              <div style={{ color: log.level === 'error' ? '#f43f5e' : log.level === 'warn' ? '#f59e0b' : '#cbd5e1', lineHeight: '1.4' }}>
                {log.message}
              </div>

              {/* Log Details Box */}
              {log.details && (
                <div style={{ marginTop: '4px', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.03)', color: '#94a3b8', fontSize: '0.72rem' }}>
                  {log.details.userAgent && <div>UA: {log.details.userAgent}</div>}
                  {log.details.secChUa && <div>Sec-Ch-Ua: {log.details.secChUa}</div>}
                  {log.details.jitterMs && <div>Jitter Delay: {log.details.jitterMs}ms</div>}
                  {log.details.strategy && <div>Strategy: {log.details.strategy}</div>}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
};
