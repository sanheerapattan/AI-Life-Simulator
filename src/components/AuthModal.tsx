import React, { useState } from 'react';
import { Lock, Mail, ShieldAlert, User, X } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import type { UserAccount, UserProfile } from '../types';

interface AuthModalProps {
  initialMode: 'login' | 'register' | 'forgot';
  onClose: () => void;
  onSuccess: (user: UserAccount, profile: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialMode, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryPhrase, setRecoveryPhrase] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const passwordChecks = [
    { label: 'At least 8 characters', ok: (mode === 'forgot' ? newPassword : password).length >= 8 },
    { label: 'One uppercase letter', ok: /[A-Z]/.test(mode === 'forgot' ? newPassword : password) },
    { label: 'One lowercase letter', ok: /[a-z]/.test(mode === 'forgot' ? newPassword : password) },
    { label: 'One number', ok: /[0-9]/.test(mode === 'forgot' ? newPassword : password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        setAuthToken(res.token);
        onSuccess(res.user, res.profile);
      } else if (mode === 'register') {
        const res = await api.register({ name, email, password, recoveryPhrase });
        setAuthToken(res.token);
        onSuccess(res.user, res.profile);
      } else {
        const res = await api.forgotPassword({ email, recoveryPhrase, newPassword });
        setInfoMessage(res.message);
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="glass-surface-elevated w-full max-w-md rounded-2xl p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 id="auth-modal-title" className="font-display text-2xl font-bold text-white mb-1.5">
          {mode === 'login'
            ? 'Sign In to Save History'
            : mode === 'register'
            ? 'Create Your Account'
            : 'Reset Your Password'}
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          {mode === 'login'
            ? 'Access your saved simulations, personal profile, and learning progress.'
            : mode === 'register'
            ? 'Passwords are securely hashed on the server. Set a recovery phrase for resets.'
            : 'Verify your account email and recovery phrase to set a new password.'}
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl bg-black/40 border border-white/12 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-black/40 border border-white/12 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl bg-black/40 border border-white/12 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>
          )}

          {(mode === 'register' || mode === 'forgot') && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {mode === 'register'
                  ? 'Account Recovery Phrase (for password reset)'
                  : 'Your Recovery Phrase'}
              </label>
              <input
                type="text"
                required
                value={recoveryPhrase}
                onChange={(e) => setRecoveryPhrase(e.target.value)}
                placeholder="e.g., purple-horizon-42"
                className="w-full rounded-xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
              />
            </div>
          )}

          {mode === 'forgot' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create new password"
                className="w-full rounded-xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
              />
            </div>
          )}

          {(mode === 'register' || mode === 'forgot') && (
            <div className="grid grid-cols-2 gap-1.5 pt-1 text-xs">
              {passwordChecks.map((chk) => (
                <span
                  key={chk.label}
                  className={chk.ok ? 'text-emerald-300' : 'text-slate-400'}
                >
                  {chk.ok ? '✓ ' : '· '}
                  {chk.label}
                </span>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-violet-glow w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
          >
            {loading
              ? 'Processing...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Update Password'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          {mode === 'login' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('register');
                }}
                className="text-violet-300 hover:text-violet-200 cursor-pointer"
              >
                Need an account? Sign up
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('forgot');
                }}
                className="hover:text-white cursor-pointer"
              >
                Forgot password?
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode('login');
              }}
              className="text-violet-300 hover:text-violet-200 cursor-pointer"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
