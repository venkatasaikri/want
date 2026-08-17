'use client';

import { useEffect, useState } from 'react';

export default function ConfigEditor() {
  const [config, setConfig] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/admin/config')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setConfig(data);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      const data = await res.json();
      if (data.success) {
        setMessage('Configuration saved successfully! Public estimator is now using these values.');
      } else {
        setMessage('Failed to save configuration.');
      }
    } catch (e) {
      setMessage('An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const newConfig = { ...config };
    newConfig.questions[index][field] = value;
    setConfig(newConfig);
  };

  const updateOption = (qIndex: number, oIndex: number, field: string, value: any) => {
    const newConfig = { ...config };
    newConfig.questions[qIndex].options[oIndex][field] = value;
    setConfig(newConfig);
  };

  const updateModifier = (field: string, value: any) => {
    const newConfig = { ...config };
    newConfig.modifiers[field] = value;
    setConfig(newConfig);
  };

  if (!config) return <div>Loading configuration...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Estimator Configuration</h1>
          <p style={{ color: 'var(--text-muted)' }}>Changes made here will immediately affect the public estimator.</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleSave} 
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '2rem', background: 'var(--success)', color: 'white', borderRadius: 'var(--radius)' }}>
          {message}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Modifiers Section */}
        <section className="card">
          <h2 style={{ marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)' }}>Global Settings & Modifiers</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Waste Factor (%)</label>
              <input 
                type="number" 
                className="input" 
                step="0.01"
                value={config.modifiers.waste_factor}
                onChange={e => updateModifier('waste_factor', parseFloat(e.target.value))}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>E.g. 0.10 for 10% waste</span>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Permit Flat Fee ($)</label>
              <input 
                type="number" 
                className="input" 
                value={config.modifiers.permit_flat_fee}
                onChange={e => updateModifier('permit_flat_fee', parseInt(e.target.value))}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Estimate Spread Range (%)</label>
              <input 
                type="number" 
                className="input" 
                value={config.modifiers.range_spread_pct}
                onChange={e => updateModifier('range_spread_pct', parseInt(e.target.value))}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>+/- variance shown to customer</span>
            </div>
          </div>
        </section>

        {/* Questions Section */}
        <section>
          <h2 style={{ marginBottom: '1.5rem' }}>Questions & Rates</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {config.questions.map((q: any, qIndex: number) => (
              <div key={q.key} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div style={{ flex: 1, marginRight: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Question Label (shown to customer)</label>
                    <input 
                      type="text" 
                      className="input" 
                      value={q.label}
                      onChange={e => updateQuestion(qIndex, 'label', e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                    <input 
                      type="checkbox" 
                      id={`active-${q.key}`}
                      checked={q.active}
                      onChange={e => updateQuestion(qIndex, 'active', e.target.checked)}
                      style={{ width: '1.2rem', height: '1.2rem' }}
                    />
                    <label htmlFor={`active-${q.key}`}>Active (Visible on site)</label>
                  </div>
                </div>

                {q.options && (
                  <div>
                    <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Options & Pricing Rules</h4>
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                          <th style={{ padding: '0.5rem' }}>Customer Sees (Label)</th>
                          <th style={{ padding: '0.5rem' }}>Rate / Multiplier</th>
                        </tr>
                      </thead>
                      <tbody>
                        {q.options.map((opt: any, oIndex: number) => {
                          const rateField = Object.keys(opt).find(k => k !== 'value' && k !== 'label');
                          return (
                            <tr key={opt.value} style={{ borderBottom: '1px solid var(--border)' }}>
                              <td style={{ padding: '0.5rem' }}>
                                <input 
                                  type="text" 
                                  className="input" 
                                  value={opt.label}
                                  onChange={e => updateOption(qIndex, oIndex, 'label', e.target.value)}
                                />
                              </td>
                              <td style={{ padding: '0.5rem' }}>
                                {rateField && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', minWidth: '80px' }}>{rateField}</span>
                                    <input 
                                      type="number" 
                                      step="0.01"
                                      className="input" 
                                      value={opt[rateField]}
                                      onChange={e => updateOption(qIndex, oIndex, rateField, parseFloat(e.target.value))}
                                      style={{ width: '120px' }}
                                    />
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
