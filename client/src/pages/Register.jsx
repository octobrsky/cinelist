import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../api/client';

// Same rules as the server, checked here first for quick feedback
function validate({ username, email, password, confirm }) {
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
    return 'Username must be 3-30 characters: letters, numbers or _.';
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Enter a valid email address.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  if (password !== confirm) return 'Passwords do not match.';
  return '';
}

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const u = await register({ username: form.username, email: form.email, password: form.password });
      toast(`Welcome to CineList, ${u.username}!`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm py-8">
      <h1 className="mb-1 text-center text-2xl font-extrabold">Create an account</h1>
      <p className="mb-6 text-center text-sm text-slate-500">Start your watchlist in seconds.</p>
      <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Username</span>
          <input className="input" autoComplete="username" value={form.username} onChange={set('username')} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Email</span>
          <input className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Password</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Confirm password</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={set('confirm')}
          />
        </label>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Creating account...' : 'Sign up'}
        </button>
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
