import React, { useState } from 'react';
import { X, Lock, Mail, ArrowRight, Cloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  onAuthSuccess?: () => void;
}

export const AuthModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
  onAuthSuccess,
}) => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        const res = await signIn(email.trim(), password);
        if (res.error) {
          setError(res.error);
        } else {
          onAuthSuccess?.();
          onClose();
        }
      } else {
        const res = await signUp(email.trim(), password);
        if (res.error) {
          setError(res.error);
        } else if (res.needsConfirmation) {
          setInfoMessage(
            'Account created! Check your email inbox for a confirmation link, then sign in.'
          );
          setMode('signin');
        } else {
          onAuthSuccess?.();
          onClose();
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-[#151519] border border-white/20 p-6 md:p-8 shadow-2xl text-white">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#D8D1C5]/70 hover:text-white p-1 rounded-lg hover:bg-[#111114] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#C9A86A] uppercase tracking-wider">
            <Cloud className="w-4 h-4" />
            <span>Live Cloud Account</span>
          </div>
          <h3 className="text-2xl font-bold text-white">
            {mode === 'signin' ? 'Pro Sign In' : 'Create Your Pro Account'}
          </h3>
          <p className="text-xs text-[#D8D1C5]/80">
            {mode === 'signin'
              ? 'Sign in to manage your live Supabase-backed studio.'
              : 'Your services, clients, and bookings will save securely to the cloud.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0A0A0B] border border-white/10 mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`py-2 rounded-lg transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold'
                : 'text-[#D8D1C5] hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2 rounded-lg transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold'
                : 'text-[#D8D1C5] hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-white mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#D8D1C5]/50 absolute left-3.5 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-[#F5F1E8]/40 focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-white mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#D8D1C5]/50 absolute left-3.5 top-2.5" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-[#F5F1E8]/40 focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold text-sm transition-all shadow-lg shadow-[#C9A86A]/20 flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 disabled:opacity-50"
          >
            <span>
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                ? 'Sign In to Cloud Dashboard'
                : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
