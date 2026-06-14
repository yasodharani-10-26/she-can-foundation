import React, { useState } from 'react';
import { motion } from 'motion/react';
import { KeyRound, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!passcode.trim()) {
      setError('Please Enter the Passcode.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        onLoginSuccess(result.token);
      } else {
        setError(result.error || 'Authentication Failed.');
      }
    } catch (err) {
      setError('Unable to reach admin portal backend.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl shadow-rose-200/40 md:p-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-800">Admin Authentication</h2>
        <p className="mt-1.5 text-xs text-slate-400">
          Enter the designated passcode to access the submitted request database.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-600 font-medium">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="passcode-input" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Passcode
          </label>
          <input
            id="passcode-input"
            type="password"
            autoComplete="current-password"
            value={passcode}
            onChange={(e) => {
              setPasscode(e.target.value);
              if (error) setError('');
            }}
            placeholder="••••••••"
            className="block w-full rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-2.5 text-sm font-mono tracking-widest text-center transition-all focus:border-violet-400 focus:bg-white focus:ring-3 focus:ring-violet-100 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition-all duration-200 cursor-pointer active:scale-98 disabled:opacity-50"
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <span>Access Terminal</span>
          )}
        </button>
      </form>

      {/* Helpful credential hint */}
      <div className="mt-6 rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
        <button
          type="button"
          onClick={() => setShowHint(!showHint)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 leading-none cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Don't know the passcode?</span>
        </button>
        {showHint && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-2 text-[11px] text-violet-600 font-medium leading-relaxed"
          >
            Since you are testing, enter <code className="rounded bg-violet-100 px-1 py-0.5 font-mono text-xs font-bold text-violet-800">shecan2026</code> to log in!
          </motion.p>
        )}
      </div>
    </div>
  );
}
