import React from 'react';
import { IndianRupee, PackageCheck, Clock, Star } from 'lucide-react';
import { formatINR } from '../lib/utils';

export interface SellerKpiStats {
  dailyRevenue: number;
  pendingOrders: number;
  completedOrders: number;
  averageRating: number;
}

interface SellerDashboardPageProps {
  sellerName: string;
  stats: SellerKpiStats;
  children?: React.ReactNode;
}

export const SellerDashboardPage: React.FC<SellerDashboardPageProps> = ({
  sellerName,
  stats,
  children
}) => {
  const kpis = [
    { label: 'Today Revenue', value: formatINR(stats.dailyRevenue), Icon: IndianRupee },
    { label: 'Pending Handovers', value: String(stats.pendingOrders), Icon: Clock },
    { label: 'Completed Orders', value: String(stats.completedOrders), Icon: PackageCheck },
    { label: 'Neighbor Rating', value: `${stats.averageRating.toFixed(1)} ★`, Icon: Star }
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-zinc-50">
            Seller Studio • {sellerName}
          </h1>
          <p className="text-xs text-zinc-500">
            Manage your community storefront, stock levels, and neighbor handovers
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(({ label, value, Icon }) => (
          <div
            key={label}
            className="glass-card rounded-2xl p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2"
          >
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-[11px] font-bold uppercase tracking-wider">{label}</span>
              <Icon className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-xl font-black text-zinc-900 dark:text-zinc-50">{value}</p>
          </div>
        ))}
      </section>

      {children}
    </div>
  );
};
