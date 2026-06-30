import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.detail || 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <h1 className="font-display text-3xl font-medium">Pull up a chair</h1>
      <p className="mt-1 text-clay">Create an account to start ordering.</p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {error && <p className="rounded-lg bg-chili/10 px-3 py-2 text-sm text-chili-dark">{error}</p>}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-clay">Username</span>
          <input name="username" value={form.username} onChange={handleChange} className="input" required autoFocus />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-clay">Email</span>
          <input type="email" name="email" value={form.email} onChange={handleChange} className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-clay">Password</span>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="input"
            minLength={6}
            required
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-ink py-3 text-sm font-semibold text-cream hover:bg-ink/85 disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-clay">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-chili hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
