'use client';

import { useEffect, useState } from 'react';

export default function LeadsDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/leads')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setLeads(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading leads...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Captured Leads</h1>
        <button className="btn btn-secondary">Export CSV</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Date</th>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Contact</th>
              <th style={{ padding: '1rem' }}>Estimate Range</th>
              <th style={{ padding: '1rem' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No leads captured yet.
                </td>
              </tr>
            ) : (
              leads.map(lead => (
                <tr key={lead.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem' }}>{new Date(lead.capturedAt).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>{lead.name}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    <div>{lead.phone}</div>
                    <div style={{ color: 'var(--text-muted)' }}>{lead.email}</div>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--success)', fontWeight: 600 }}>
                    ${lead.estimateLow.toLocaleString()} - ${lead.estimateHigh.toLocaleString()}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    <details>
                      <summary style={{ cursor: 'pointer', color: 'var(--primary)' }}>View Answers</summary>
                      <pre style={{ marginTop: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '4px' }}>
                        {JSON.stringify(JSON.parse(lead.answers), null, 2)}
                      </pre>
                    </details>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
