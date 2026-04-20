import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../../services/authService';

export default function SignupForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      return setError('Passwords do not match');
    }

    try {
      setError('');
      setLoading(true);
      await registerUser(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to create an account. ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">Email</label>
        <input
          type="email"
          id="email"
          className="w-full rounded-md border border-terracotta-200 bg-white px-3 py-2 text-sm outline-none ring-terracotta-200 placeholder:text-slate-400 focus:ring"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">Password</label>
        <input
          type="password"
          id="password"
          className="w-full rounded-md border border-terracotta-200 bg-white px-3 py-2 text-sm outline-none ring-terracotta-200 placeholder:text-slate-400 focus:ring"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="passwordConfirm" className="mb-1 block text-sm font-medium text-slate-700">Confirm Password</label>
        <input
          type="password"
          id="passwordConfirm"
          className="w-full rounded-md border border-terracotta-200 bg-white px-3 py-2 text-sm outline-none ring-terracotta-200 placeholder:text-slate-400 focus:ring"
          required
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-terracotta-600 px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Creating...' : 'Sign Up'}
      </button>
    </form>
  );
}
