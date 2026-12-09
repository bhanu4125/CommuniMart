import React from 'react';
import { motion } from 'framer-motion';
import { Store, Megaphone, PackageCheck, MessageCircle, User } from 'lucide-react';

export type MobileNavTab = 'marketplace' | 'notices' | 'orders' | 'chat' | 'resident';

interface MobileBottomBarProps {
  activeTab: MobileNavTab;
  onSelectTab: (tab: MobileNavTab) => void;
}

const ITEMS: Array<{
  id: MobileNavTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'marketplace', label: 'Market', Icon: Store },
  { id: 'notices', label: 'Notices', Icon: Megaphone },
  { id: 'orders', label: 'Orders', Icon: PackageCheck },
  { id: 'chat', label: 'Chat', Icon: MessageCircle },
  { id: 'resident', label: 'My Flat', Icon: User }
];

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-lg px-2 py-1.5"
    >
      <div className="flex items-center justify-around">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`relative flex flex-col items-center justify-center px-3 py-1.5 rounded-2xl text-[10px] font-bold transition ${
                isActive ? 'text-teal-700 dark:text-teal-300' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileNavActivePill"
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  className="absolute inset-0 rounded-2xl bg-teal-50 dark:bg-teal-950/60 -z-10"
                />
              )}
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
