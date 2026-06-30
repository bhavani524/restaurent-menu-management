import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <h1 className="font-display text-3xl font-medium">Welcome back</h1>
      <p className="mt-1 text-clay">Sign in to keep your orders moving.</p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {error && <p className="rounded-lg bg-chili/10 px-3 py-2 text-sm text-chili-dark">{error}</p>}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-clay">Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input"
            required
            autoFocus
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-clay">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            required
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-ink py-3 text-sm font-semibold text-cream hover:bg-ink/85 disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-clay">
        New here?{' '}
        <Link to="/register" className="font-semibold text-chili hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
