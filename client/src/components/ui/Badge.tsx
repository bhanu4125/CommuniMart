import React from 'react';

export interface BadgeProps {
  variant?: 'teal' | 'amber' | 'emerald' | 'rose' | 'zinc';
  className?: string;
  children: React.ReactNode;
}

const BADGE_VARIANTS: Record<NonNullable<BadgeProps['variant']>, string> = {
  teal: 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200/60 dark:border-teal-800/60',
  amber:
    'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60',
  emerald:
    'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60',
  rose: 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/60',
  zinc: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200/60 dark:border-zinc-700/60'
};

export const Badge: React.FC<BadgeProps> = ({ variant = 'teal', className = '', children }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
