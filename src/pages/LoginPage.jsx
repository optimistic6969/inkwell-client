import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, ShieldCheck, UserCheck, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back to Inkwell!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
      toast.error('Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Fast Demo Login for instant testing & evaluation
  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    try {
      await login(demoEmail, demoPassword);
      toast.success(`Signed in as ${demoEmail.split('@')[0]}`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Quick login failed.');
      toast.error('Failed to log in with demo account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30 mb-2">
            <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
              <path d="M19.07 4.93l-1.41-1.41a3.003 3.003 0 00-4.24 0L4 12.93V19h6.07l9.41-9.41a3.003 3.003 0 00-.41-4.66zM5.5 17.5v-3.07L12 7.93l3.07 3.07-6.5 6.5H5.5zM20 20H4a1 1 0 000 2h16a1 1 0 000-2z" />
            </svg>
          </div>
          <h2 className="font-serif font-bold text-3xl text-slate-900 dark:text-white">
            Welcome to Inkwell
          </h2>
          <p className="text-sm text-slate-500 font-serif">
            Sign in to read, discuss, and publish meaningful stories.
          </p>
        </div>

        {/* 1-Click Demo Profiles Box */}
        <div className="p-4 rounded-3xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
            ⚡ Quick Demo Accounts (1-Click Fill & Sign In)
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@inkwell.dev', 'password123')}
              className="p-2.5 rounded-2xl bg-white dark:bg-[#0c101c] border border-indigo-200 dark:border-indigo-800/40 text-left hover:border-indigo-500 transition-all shadow-xs hover:scale-[1.02]"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-purple-600 dark:text-purple-400">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </div>
              <p className="text-[10px] text-slate-400 truncate">Alexander</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('author@inkwell.dev', 'password123')}
              className="p-2.5 rounded-2xl bg-white dark:bg-[#0c101c] border border-indigo-200 dark:border-indigo-800/40 text-left hover:border-indigo-500 transition-all shadow-xs hover:scale-[1.02]"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                <UserCheck className="w-3.5 h-3.5" /> Author
              </div>
              <p className="text-[10px] text-slate-400 truncate">Elena</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('reader@inkwell.dev', 'password123')}
              className="p-2.5 rounded-2xl bg-white dark:bg-[#0c101c] border border-indigo-200 dark:border-indigo-800/40 text-left hover:border-indigo-500 transition-all shadow-xs hover:scale-[1.02]"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
                <BookOpen className="w-3.5 h-3.5" /> Reader
              </div>
              <p className="text-[10px] text-slate-400 truncate">Marcus</p>
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="p-8 rounded-3xl bg-white dark:bg-[#0c101c] border border-slate-200/80 dark:border-slate-800/80 shadow-xl">
          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full text-sm px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full text-sm px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mt-2 hover:scale-[1.01]"
            >
              {loading ? 'Authenticating...' : 'Sign In to Inkwell'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
