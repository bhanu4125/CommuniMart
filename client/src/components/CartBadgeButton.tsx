import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface CartBadgeButtonProps {
  count: number;
  onClick: () => void;
}

export const CartBadgeButton: React.FC<CartBadgeButtonProps> = ({ count, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open cart (${count} items)`}
      className="relative p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-200 hover:border-teal-500 transition"
    >
      <ShoppingBag className="w-4 h-4" />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-teal-600 text-white text-[10px] font-black flex items-center justify-center shadow-sm">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
};
