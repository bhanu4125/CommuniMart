import React, { useState } from 'react';
import { Building2, ChevronDown, Check } from 'lucide-react';

const COMMUNITIES = [
  'Phase 1 - Green Meadows',
  'Phase 2 - Cedar Enclave',
  'Villa Grove Estates'
] as const;

interface CommunitySwitcherProps {
  activeCommunity: string;
  onSelect: (community: string) => void;
}

export const CommunitySwitcher: React.FC<CommunitySwitcherProps> = ({
  activeCommunity,
  onSelect
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/70 text-xs font-bold text-teal-800 dark:text-teal-200 hover:bg-teal-100/80 transition"
        aria-expanded={open}
      >
        <Building2 className="w-3.5 h-3.5 text-teal-600" />
        <span className="max-w-[140px] truncate">{activeCommunity}</span>
        <ChevronDown className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute left-0 mt-1.5 w-56 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-40">
          {COMMUNITIES.map((community) => (
            <button
              key={community}
              type="button"
              onClick={() => {
                onSelect(community);
                setOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition text-left"
            >
              <span className="truncate">{community}</span>
              {activeCommunity === community && <Check className="w-3.5 h-3.5 text-teal-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
