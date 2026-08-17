'use client';

import { useEffect, useState } from 'react';

export default function PublicEstimator() {
  const [config, setConfig] = useState<any>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [estimate, setEstimate] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setConfig(data);
        } else {
          setError(data.error);
        }
      })
      .catch(err => {
        setError('Failed to connect to the server. Please ensure the database is accessible.');
      });
  }, []);

  if (!config) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', gap: '1rem' }}>
        <div>Loading estimator...</div>
        {error && <div style={{ color: 'var(--danger)', maxWidth: '400px', textAlign: 'center' }}>{error}</div>}
      </div>
    );
  }

  const activeQuestions = config.questions.filter((q: any) => q.active);
  const totalSteps = activeQuestions.length + 1; // +1 for contact step

  const handleNext = () => {
    // Validate current step
    const currentQ = activeQuestions[step];
    if (currentQ && currentQ.required && !answers[currentQ.key]) {
      setError('Please answer the question before proceeding.');
      return;
    }
    
    // Custom validation for roof_area
    if (currentQ && currentQ.key === 'roof_area') {
      const val = Number(answers[currentQ.key]);
      if (val < currentQ.min || val > currentQ.max) {
        setError(`Please enter an area between ${currentQ.min} and ${currentQ.max} sq ft.`);
        return;
      }
    }

    setError('');
    setStep(s => Math.min(s + 1, totalSteps - 1));
  };

  const handleBack = () => {
    setError('');
    setStep(s => Math.max(s - 1, 0));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.name || !contact.phone) {
      setError('Name and phone are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...contact,
          answers
        })
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setEstimate(data);
      }
    } catch (err) {
      setError('Failed to get estimate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Render Result
  if (estimate) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1rem' }}>
        <div className="card glass" style={{ width: '100%', maxWidth: '500px', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--success)', marginBottom: '1rem' }}>Your Estimate is Ready!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Based on your details, here is the estimated cost range for your new roof.</p>
          
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2rem' }}>
            ${estimate.estimateLow.toLocaleString()} - ${estimate.estimateHigh.toLocaleString()}
          </div>
          
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            We've received your information and will be in touch shortly to schedule a formal inspection.
          </p>
          <button 
            className="btn btn-secondary" 
            style={{ marginTop: '2rem' }}
            onClick={() => window.location.reload()}
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  // Render Contact Step
  if (step === activeQuestions.length) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1rem' }}>
        <div className="card glass" style={{ width: '100%', maxWidth: '500px' }}>
          <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>Almost done!</h2>
            <p style={{ color: 'var(--text-muted)' }}>Where should we send your estimate?</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && <div style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>{error}</div>}
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Name *</label>
              <input 
                type="text" 
                className="input" 
                value={contact.name} 
                onChange={e => setContact({ ...contact, name: e.target.value })} 
                required 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Phone Number *</label>
              <input 
                type="tel" 
                className="input" 
                value={contact.phone} 
                onChange={e => setContact({ ...contact, phone: e.target.value })} 
                required 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email Address (Optional)</label>
              <input 
                type="email" 
                className="input" 
                value={contact.email} 
                onChange={e => setContact({ ...contact, email: e.target.value })} 
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={handleBack}>Back</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Calculating...' : 'Get My Estimate'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render Question Step
  const currentQ = activeQuestions[step];
  
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1rem' }}>
      <div className="card glass" style={{ width: '100%', maxWidth: '500px' }}>
        
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--primary)', marginBottom: '0.5rem', fontWeight: 600 }}>
            Step {step + 1} of {totalSteps}
          </div>
          <div style={{ height: '4px', background: 'var(--surface-hover)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'var(--primary)', width: `${((step) / totalSteps) * 100}%`, transition: 'width 0.3s ease' }}></div>
          </div>
        </div>

        <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>{currentQ.label}</h2>

        {error && <div style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          {currentQ.type === 'number' && (
            <div>
              <input 
                type="number" 
                className="input" 
                placeholder={`e.g. 2000 ${currentQ.unit || ''}`}
                value={answers[currentQ.key] || ''}
                onChange={e => setAnswers({ ...answers, [currentQ.key]: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleNext()}
                autoFocus
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Enter a value between {currentQ.min} and {currentQ.max} {currentQ.unit}.
              </div>
            </div>
          )}

          {currentQ.type === 'select' && currentQ.options.map((opt: any) => (
            <button
              key={opt.value}
              className={`input ${answers[currentQ.key] === opt.value ? 'selected' : ''}`}
              style={{ 
                textAlign: 'left', 
                cursor: 'pointer',
                borderColor: answers[currentQ.key] === opt.value ? 'var(--primary)' : 'var(--border)',
                background: answers[currentQ.key] === opt.value ? 'rgba(59, 130, 246, 0.1)' : 'rgba(30, 41, 59, 0.5)'
              }}
              onClick={() => {
                setAnswers({ ...answers, [currentQ.key]: opt.value });
                setError('');
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button 
            className="btn btn-secondary" 
            onClick={handleBack}
            style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
          >
            Back
          </button>
          <button className="btn btn-primary" onClick={handleNext}>
            Next Step
          </button>
        </div>
      </div>
    </div>
  );
}
