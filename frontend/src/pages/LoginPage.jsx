import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Login failed');
        }

        login(result.token, result.data);
        if (result.data.role === 'agent') {
          navigate('/agent', { replace: true });
        } else {
          navigate('/my-parcels', { replace: true });
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Registration failed');
        }

        setSuccessMsg('Registration successful. Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-split-wrapper">
      <div className="auth-split">
        <div className="auth-hero">
          <div className="auth-hero-brand">
            <span className="hero-badge">SP</span>
            <span>SwiftParcel Logistics</span>
          </div>

          <div className="auth-hero-body">
            <h1>Deliver with confidence.</h1>
            <p>
              Book courier shipments from verified hubs, calculate transparent fares instantly, and
              monitor every parcel status from dispatch to delivery.
            </p>

            <div className="hero-illustration" aria-hidden="true">
              <svg viewBox="0 0 280 96" fill="none" className="hero-svg">
                <rect x="8" y="20" width="64" height="56" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                <path d="M26 42h28M26 52h18" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M84 48h46" stroke="#2563EB" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
                <circle cx="140" cy="48" r="16" fill="#2563EB" />
                <path d="M134 48l4 4 8-8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M168 48h40" stroke="#14B8A6" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
                <rect x="216" y="24" width="56" height="48" rx="8" fill="#1E293B" stroke="#14B8A6" strokeWidth="1.5" />
                <path d="M232 48l12-8 12 8v12h-24V48Z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
            </div>

            <ul className="hero-features">
              <li>
                <span className="feature-dot" />
                <span>Instant hub selection &amp; transparent fare calculation</span>
              </li>
              <li>
                <span className="feature-dot" />
                <span>Clear milestone tracking from booked to delivered</span>
              </li>
              <li>
                <span className="feature-dot" />
                <span>Secure JWT-authenticated customer &amp; agent portals</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-header">
            <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p>
              {mode === 'login'
                ? 'Sign in to manage and track your shipments'
                : 'Register as a SwiftParcel customer in seconds'}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'register' ? 6 : undefined}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="phone">Phone Number (Optional)</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            )}

            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
