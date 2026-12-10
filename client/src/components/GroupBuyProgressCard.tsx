import React, { useEffect, useState } from 'react';
import { Users, Clock, Sparkles } from 'lucide-react';
import { formatINR } from '../lib/utils';

export interface GroupBuyPoolView {
  _id: string;
  title: string;
  basePrice: number;
  currentUnits: number;
  targetUnits: number;
  unlockedDiscountPercent: number;
  expiresAt: string;
}

interface GroupBuyProgressCardProps {
  pool: GroupBuyPoolView;
  onJoinPool: (poolId: string) => void;
}

const formatCountdown = (expiresAt: string, nowMs: number): string => {
  const diff = Math.max(0, new Date(expiresAt).getTime() - nowMs);
  const hours = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  const secs = Math.floor((diff % 60_000) / 1000);
  return `${hours}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
};

export const GroupBuyProgressCard: React.FC<GroupBuyProgressCardProps> = ({ pool, onJoinPool }) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const progressPct = Math.min(100, Math.round((pool.currentUnits / pool.targetUnits) * 100));
  const effectivePrice = Math.round(pool.basePrice * (1 - pool.unlockedDiscountPercent / 100));

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3 border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-100">{pool.title}</h3>
          <div className="flex items-center gap-2 mt-1 text-xs">
            <span className="font-black text-teal-700 dark:text-teal-300">
              {formatINR(effectivePrice)}
            </span>
            {pool.unlockedDiscountPercent > 0 && (
              <span className="text-[11px] text-zinc-400 line-through">
                {formatINR(pool.basePrice)}
              </span>
            )}
          </div>
        </div>
        {pool.unlockedDiscountPercent > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
            <Sparkles className="w-3 h-3" />
            {pool.unlockedDiscountPercent}% OFF
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-zinc-500 font-semibold">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-teal-600" />
            {pool.currentUnits} / {pool.targetUnits} units claimed
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            {formatCountdown(pool.expiresAt, nowMs)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onJoinPool(pool._id)}
        className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
      >
        Join Neighbor Pool
      </button>
    </div>
  );
};
