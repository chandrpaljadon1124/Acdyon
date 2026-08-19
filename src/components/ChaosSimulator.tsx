import React from 'react';
import { Flame, AlertTriangle, Cpu, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ChaosSimState } from '../engine/types';

interface ChaosSimulatorProps {
  chaosState: ChaosSimState;
  setChaosState: React.Dispatch<React.SetStateAction<ChaosSimState>>;
  onResetChaos: () => void;
}

export const ChaosSimulator: React.FC<ChaosSimulatorProps> = ({
  chaosState,
  setChaosState,
  onResetChaos
}) => {
  const isAnyChaosActive =
    chaosState.forceRateLimit ||
    chaosState.forceDomMutation ||
    chaosState.forceIpBlock ||
    chaosState.forceEmptyPayload;

  return (
    <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--accent-amber)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Flame size={20} style={{ color: 'var(--accent-amber)' }} />
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Resilience Chaos Simulator</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Test how the pipeline handles real-world failure scenarios live
            </p>
          </div>
        </div>

        {isAnyChaosActive && (
          <button className="btn btn-secondary" onClick={onResetChaos} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
            <CheckCircle2 size={14} style={{ color: 'var(--accent-emerald)' }} />
            <span>Reset All Scenarios</span>
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
        
        {/* Scenario 1: Rate Limit 429 */}
        <button
          type="button"
          onClick={() => setChaosState(prev => ({ ...prev, forceRateLimit: !prev.forceRateLimit }))}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: chaosState.forceRateLimit ? '1.5px solid var(--accent-amber)' : '1px solid var(--border-color)',
            background: chaosState.forceRateLimit ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            textAlign: 'left',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Rate Limit (HTTP 429)</span>
            <AlertTriangle size={15} style={{ color: chaosState.forceRateLimit ? 'var(--accent-amber)' : 'var(--text-muted)' }} />
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Triggers Circuit Breaker exponential backoff
          </p>
        </button>

        {/* Scenario 2: DOM Mutation */}
        <button
          type="button"
          onClick={() => setChaosState(prev => ({ ...prev, forceDomMutation: !prev.forceDomMutation }))}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: chaosState.forceDomMutation ? '1.5px solid var(--accent-cyan)' : '1px solid var(--border-color)',
            background: chaosState.forceDomMutation ? 'rgba(6, 182, 212, 0.15)' : 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            textAlign: 'left',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>DOM Class Mutation</span>
            <Cpu size={15} style={{ color: chaosState.forceDomMutation ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Triggers Tier 2 Heuristic Fallback Engine
          </p>
        </button>

        {/* Scenario 3: IP Block 403 */}
        <button
          type="button"
          onClick={() => setChaosState(prev => ({ ...prev, forceIpBlock: !prev.forceIpBlock }))}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: chaosState.forceIpBlock ? '1.5px solid var(--accent-rose)' : '1px solid var(--border-color)',
            background: chaosState.forceIpBlock ? 'rgba(244, 63, 94, 0.15)' : 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            textAlign: 'left',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>IP Block (HTTP 403)</span>
            <ShieldAlert size={15} style={{ color: chaosState.forceIpBlock ? 'var(--accent-rose)' : 'var(--text-muted)' }} />
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Triggers automated source fallback router
          </p>
        </button>

      </div>
    </div>
  );
};
