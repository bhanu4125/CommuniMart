import React, { useState } from 'react';
import { Home, EyeOff, ShieldCheck, Save } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/useAuthStore';

const BLOCKS = ['Tower A', 'Tower B', 'Tower C', 'Villa Grove'];

export const AddressManagerForm: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [phase, setPhase] = useState(user?.phase || 'Phase 1 - Green Meadows');
  const [block, setBlock] = useState(user?.block || 'Tower A');
  const [flatNumber, setFlatNumber] = useState(user?.flatNumber || '');
  const [hideFlatNumber, setHideFlatNumber] = useState(Boolean(user?.hideFlatNumber));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flatNumber.trim()) {
      toast.error('Flat / Villa number is required');
      return;
    }

    try {
      setSaving(true);
      const res = await api.patch('/auth/profile/address', {
        phase: phase.trim(),
        block,
        flatNumber: flatNumber.trim(),
        hideFlatNumber
      });
      if (res.data?.user) {
        setUser(res.data.user);
      }
      toast.success('Society unit address updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update address');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="glass-card rounded-3xl p-5 space-y-4 border border-zinc-200 dark:border-zinc-800"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Home className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-100">
            Unit & Door Privacy Manager
          </h3>
        </div>
        <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full">
          {block}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Phase / Society
          </label>
          <input
            type="text"
            value={phase}
            onChange={(e) => setPhase(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Tower / Block
          </label>
          <select
            value={block}
            onChange={(e) => setBlock(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold"
          >
            {BLOCKS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Flat / Villa #
          </label>
          <input
            type="text"
            value={flatNumber}
            onChange={(e) => setFlatNumber(e.target.value)}
            placeholder="e.g. A-402"
            required
            className="w-full text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      <label className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/70 cursor-pointer">
        <div className="flex items-center gap-2.5">
          {hideFlatNumber ? (
            <EyeOff className="w-4 h-4 text-amber-500" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-teal-600" />
          )}
          <div>
            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Mask door number on public listings
            </p>
            <p className="text-[11px] text-zinc-500">
              Revealed only after you accept a neighbor&apos;s order
            </p>
          </div>
        </div>
        <input
          type="checkbox"
          checked={hideFlatNumber}
          onChange={(e) => setHideFlatNumber(e.target.checked)}
          className="h-4 w-4 accent-teal-600"
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold transition shadow-sm"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Unit Address'}</span>
        </button>
      </div>
    </form>
  );
};
