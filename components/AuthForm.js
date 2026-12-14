'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthForm({ isAdminGate = false, currentUser = null }) {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const isRegister = !isAdminGate && mode === 'register';
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister
        ? { name, email: identifier, password }
        : { username: identifier, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Authentication failed');
      }
      if (isAdminGate && data.user?.role !== 'admin') {
        throw new Error('Administrator credentials are required for /admin.');
      }
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  }

  return (
    <div className="auth-card">
      <div className="eyebrow" style={{ textAlign: 'center' }}>
        {isAdminGate ? 'ITPC CMS ADMIN' : 'ITPC PORTAL'}
      </div>
      <h1
        style={{
          fontSize: '1.55rem',
          fontWeight: 800,
          textAlign: 'center',
          color: 'var(--color-primary-deep)',
          marginBottom: '1.25rem'
        }}
      >
        {isAdminGate
          ? 'Admin Dashboard Login'
          : mode === 'login'
            ? 'Sign In to Your Account'
            : 'Create Customer Account'}
      </h1>

      {isAdminGate && currentUser && currentUser.role !== 'admin' ? (
        <div
          className="form-status error"
          role="status"
          style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}
        >
          <span>Signed in as customer ({currentUser.email}). Admin role required.</span>
          <button type="button" className="itpc-chip-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      ) : null}

      {!isAdminGate ? (
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab-btn${mode === 'login' ? ' active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab-btn${mode === 'register' ? ' active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        {!isAdminGate && mode === 'register' ? (
          <div>
            <label className="form-label" htmlFor="auth-name">
              Full Name *
            </label>
            <input
              id="auth-name"
              type="text"
              className="form-input"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        ) : null}

        <div>
          <label className="form-label" htmlFor="auth-identifier">
            {!isAdminGate && mode === 'register' ? 'Email Address *' : 'Username or Email *'}
          </label>
          <input
            id="auth-identifier"
            type={!isAdminGate && mode === 'register' ? 'email' : 'text'}
            className="form-input"
            placeholder={isAdminGate ? 'admin@fib-it.ae' : 'admin@fib-it.ae or you@example.com'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="form-label" htmlFor="auth-pass">
            Password *
          </label>
          <input
            id="auth-pass"
            type="password"
            className="form-input"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-gold" style={{ width: '100%', marginTop: '0.25rem' }} disabled={loading}>
          {loading ? 'Please wait...' : !isAdminGate && mode === 'register' ? 'Create Account' : 'Sign In'}
        </button>

        {error ? (
          <div className="form-status error" role="status">
            {error}
          </div>
        ) : null}
      </form>

      <div
        style={{
          marginTop: '1.25rem',
          padding: '0.85rem 1rem',
          borderRadius: '0.75rem',
          background: 'var(--color-primary-light)',
          border: '1px solid var(--color-periwinkle)',
          fontSize: '0.8rem',
          color: 'var(--color-text-body)'
        }}
      >
        <strong style={{ color: 'var(--color-primary)', display: 'block', marginBottom: '0.2rem' }}>
          Admin Credentials (.env):
        </strong>
        Email: <code>admin@fib-it.ae</code> &bull; Password: configured via <code>ADMIN_PASSWORD</code> in <code>.env</code>
      </div>
    </div>
  );
}
