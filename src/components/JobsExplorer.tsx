import React, { useState } from 'react';
import { Search, Briefcase, MapPin, DollarSign, Calendar, ExternalLink, Code, Database } from 'lucide-react';
import { ScrapedJob } from '../engine/types';

interface JobsExplorerProps {
  jobs: ScrapedJob[];
}

export const JobsExplorer: React.FC<JobsExplorerProps> = ({ jobs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJob, setSelectedJob] = useState<ScrapedJob | null>(null);

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTierBadge = (strategy: ScrapedJob['parsingStrategyUsed']) => {
    if (strategy.includes('Tier 0')) return <span className="badge badge-emerald">JSON-LD (TIER 0)</span>;
    if (strategy.includes('Tier 1')) return <span className="badge badge-cyan">SELECTOR (TIER 1)</span>;
    if (strategy.includes('Tier 2')) return <span className="badge badge-amber">HEURISTIC (TIER 2)</span>;
    return <span className="badge badge-violet">DIRECT API</span>;
  };

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} style={{ color: 'var(--accent-cyan)' }} />
            <span>Extracted Job Feed Explorer</span>
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Real-time extracted listings with strategy lineage tracking
          </p>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', minWidth: '240px' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search listings or companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '7px 12px 7px 32px',
              borderRadius: '6px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          No jobs extracted yet. Execute an ingestion run above to populate real listings.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease'
              } as React.CSSProperties}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '1.3' }}>
                    {job.title}
                  </h3>
                  {getTierBadge(job.parsingStrategyUsed)}
                </div>

                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Briefcase size={14} />
                  <span>{job.company}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={13} style={{ color: 'var(--text-muted)' }} />
                    {job.location}
                  </span>
                  {job.salary && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                      <DollarSign size={13} />
                      {job.salary}
                    </span>
                  )}
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} style={{ color: 'var(--text-muted)' }} />
                    {job.postedDate}
                  </span>
                </div>

                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4', marginBottom: '12px' }}>
                  {job.descriptionSnippet}
                </p>
              </div>

              {/* Card Footer Actions */}
              <div style={{ paddingTop: '10px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Source: {job.source}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedJob(job)}
                    style={{ fontSize: '0.7rem', padding: '4px 8px' }}
                    title="Inspect raw payload"
                  >
                    <Code size={13} />
                    <span>Raw JSON</span>
                  </button>

                  <a
                    href={job.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                    style={{ fontSize: '0.7rem', padding: '4px 8px', textDecoration: 'none' }}
                  >
                    <span>Apply</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Raw JSON Modal Drawer */}
      {selectedJob && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', background: '#0a0d14' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Raw Payload Inspector — {selectedJob.id}</h3>
              <button className="btn btn-secondary" onClick={() => setSelectedJob(null)} style={{ padding: '4px 8px' }}>✕</button>
            </div>
            <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
              <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#38bdf8', background: '#070a0f', padding: '14px', borderRadius: '6px', overflowX: 'auto' }}>
                {JSON.stringify(selectedJob, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
