import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ChevronRight, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ACTIVITY_OPTIONS = [
  { value: 'sedentary',  label: 'Sedentary',    sub: 'Little or no exercise' },
  { value: 'light',      label: 'Lightly active', sub: '1–3 days/week' },
  { value: 'moderate',   label: 'Moderately active', sub: '3–5 days/week' },
  { value: 'active',     label: 'Active',        sub: '6–7 days/week' },
  { value: 'very_active',label: 'Very active',   sub: 'Hard exercise daily' },
];

const GOAL_OPTIONS = [
  { value: 'lose',     label: '🎯 Lose weight',  sub: 'Create a calorie deficit' },
  { value: 'maintain', label: '⚖️ Maintain weight', sub: 'Eat at maintenance' },
  { value: 'gain',     label: '💪 Gain muscle',  sub: 'Small calorie surplus' },
];

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep]       = useState(1);
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    age: '', gender: 'other', height: '', weight: '',
    activityLevel: 'moderate', goal: 'maintain',
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const nextStep = (e) => {
    e.preventDefault();
    setError('');
    if (step === 1) {
      if (!form.name || !form.email || !form.password) return setError('All fields are required');
      if (form.password.length < 6) return setError('Password must be at least 6 characters');
    }
    setStep((s) => s + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-panel-left">
        <div className="auth-panel-left-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem', marginBottom: '2rem' }}>
            <div style={{ width: 40, height: 40, background: 'rgba(16,185,129,.2)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', border: '1px solid rgba(16,185,129,.3)' }}>🥗</div>
            <span style={{ fontWeight: 700, fontSize: '1.125rem' }}>NutriTrack</span>
          </div>
          <h2>Start your nutrition journey today</h2>
          <p>Create your free account and get personalised calorie targets based on your unique body metrics and fitness goal.</p>
          <ul className="auth-feature-list">
            <li>Personalised calorie &amp; macro goals</li>
            <li>65+ foods in the database</li>
            <li>Beautiful, mobile-friendly dashboard</li>
            <li>Weight tracking with charts</li>
          </ul>
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-panel-right">
        <div className="auth-form-wrap">
          <div className="auth-logo">
            <div className="auth-logo-icon">🥗</div>
            NutriTrack
          </div>

          {/* Steps indicator */}
          <div className="signup-steps">
            {[1, 2, 3].map((s) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: s < 3 ? '1' : 'none' }}>
                <div className={`step-dot ${step === s ? 'active' : step > s ? 'done' : ''}`}>
                  {step > s ? '✓' : s}
                </div>
                {s < 3 && <div className={`step-line ${step > s ? 'done' : ''}`} />}
              </div>
            ))}
          </div>

          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: '.75rem 1rem', borderRadius: 8, fontSize: '.875rem', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          {/* Step 1 — Account */}
          {step === 1 && (
            <form onSubmit={nextStep}>
              <h1 className="auth-title">Create account</h1>
              <p className="auth-sub">Step 1 of 3 — Your credentials</p>
              <div className="form-group">
                <label className="form-label">Full name</label>
                <input className="form-input" placeholder="Jane Doe" value={form.name} onChange={set('name')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email address</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="form-input"
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={set('password')}
                    required
                    style={{ paddingRight: '2.75rem' }}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    style={{ position: 'absolute', right: '.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}>
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg">
                Continue <ChevronRight size={18} />
              </button>
              <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
            </form>
          )}

          {/* Step 2 — Body stats */}
          {step === 2 && (
            <form onSubmit={nextStep}>
              <h1 className="auth-title">Your body stats</h1>
              <p className="auth-sub">Step 2 of 3 — Used to calculate your calorie goal</p>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input className="form-input" type="number" placeholder="25" min="10" max="100" value={form.age} onChange={set('age')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-select" value={form.gender} onChange={set('gender')}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Prefer not to say</option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Height (cm)</label>
                  <input className="form-input" type="number" placeholder="170" min="100" max="250" value={form.height} onChange={set('height')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Weight (kg)</label>
                  <input className="form-input" type="number" placeholder="70" min="30" max="300" value={form.weight} onChange={set('weight')} />
                </div>
              </div>
              <p className="form-hint" style={{ marginBottom: '1rem' }}>These fields are optional but enable personalised calorie goals.</p>
              <div style={{ display: 'flex', gap: '.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}><ChevronLeft size={18} /> Back</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Continue <ChevronRight size={18} /></button>
              </div>
            </form>
          )}

          {/* Step 3 — Goals */}
          {step === 3 && (
            <form onSubmit={handleSubmit}>
              <h1 className="auth-title">Your fitness goal</h1>
              <p className="auth-sub">Step 3 of 3 — Almost done!</p>

              <div className="form-group">
                <label className="form-label">Activity level</label>
                <select className="form-select" value={form.activityLevel} onChange={set('activityLevel')}>
                  {ACTIVITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label} — {o.sub}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Goal</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                  {GOAL_OPTIONS.map((g) => (
                    <label key={g.value} style={{ display: 'flex', alignItems: 'center', gap: '.75rem', padding: '.75rem', border: `1.5px solid ${form.goal === g.value ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 8, cursor: 'pointer', background: form.goal === g.value ? 'var(--primary-xlight)' : '#fff', transition: 'all .15s' }}>
                      <input type="radio" name="goal" value={g.value} checked={form.goal === g.value} onChange={set('goal')} style={{ accentColor: 'var(--primary)' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '.9375rem' }}>{g.label}</div>
                        <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>{g.sub}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}><ChevronLeft size={18} /> Back</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
                  {loading ? 'Creating account…' : '🎉 Create Account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
