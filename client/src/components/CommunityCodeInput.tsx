import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

interface CommunityCodeInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const CommunityCodeInput: React.FC<CommunityCodeInputProps> = ({ value, onChange }) => {
  const [status, setStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');

  const handleVerify = async () => {
    if (!value.trim()) return;
    setStatus('checking');
    try {
      await api.post('/auth/verify-invite-code', { code: value.trim() });
      setStatus('valid');
    } catch {
      setStatus('invalid');
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">
        Society Invite Code (Optional)
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <KeyRound className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={value}
            onChange={(e) => {
              onChange(e.target.value.toUpperCase());
              setStatus('idle');
            }}
            placeholder="e.g. GREEN2026"
            className="w-full text-xs pl-8 pr-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 uppercase font-mono"
          />
        </div>
        <button
          type="button"
          onClick={handleVerify}
          disabled={!value.trim() || status === 'checking'}
          className="px-3 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-xs font-bold border border-teal-200 dark:border-teal-800 hover:bg-teal-100 disabled:opacity-50 transition"
        >
          {status === 'checking' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Verify'}
        </button>
      </div>
      {status === 'valid' && (
        <p className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Instant resident verification unlocked
        </p>
      )}
      {status === 'invalid' && (
        <p className="text-[11px] font-medium text-amber-600">
          Code not recognized — your unit will enter committee approval queue.
        </p>
      )}
    </div>
  );
};
