import React, { useMemo } from 'react';
import { BarChart3, Clock, IndianRupee, ShoppingBag, TrendingUp } from 'lucide-react';

export interface CategoryMetric {
  category: string;
  orders: number;
  revenue: number;
}

export interface HourlyOrderMetric {
  hourLabel: string;
  orders: number;
}

interface AdminAnalyticsPanelProps {
  communityName: string;
  totalGmv: number;
  totalOrders: number;
  activeNeighbors: number;
  categories: CategoryMetric[];
  hourlyVolume: HourlyOrderMetric[];
}

export const AdminAnalyticsPanel: React.FC<AdminAnalyticsPanelProps> = ({
  communityName,
  totalGmv,
  totalOrders,
  activeNeighbors,
  categories,
  hourlyVolume
}) => {
  const maxCategoryRevenue = useMemo(
    () => Math.max(1, ...categories.map((c) => c.revenue)),
    [categories]
  );

  const maxHourlyOrders = useMemo(
    () => Math.max(1, ...hourlyVolume.map((h) => h.orders)),
    [hourlyVolume]
  );

  const peakHour = useMemo(() => {
    if (hourlyVolume.length === 0) return 'N/A';
    return hourlyVolume.reduce((best, cur) => (cur.orders > best.orders ? cur : best)).hourLabel;
  }, [hourlyVolume]);

  return (
    <section
      aria-label="Community Analytics Overview"
      className="space-y-5 rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              {communityName} · Society Analytics
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Top performing categories and peak ordering windows
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          <Clock className="h-3.5 w-3.5" />
          Peak Hour: {peakHour}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Monthly GMV</span>
            <IndianRupee className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-zinc-100">
            ₹{totalGmv.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Completed Orders</span>
            <ShoppingBag className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-zinc-100">{totalOrders}</p>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Active Neighbors</span>
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-zinc-100">
            {activeNeighbors}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200/70 p-4 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
            Top Categories by Revenue
          </h3>
          <div className="mt-3 space-y-3">
            {categories.map((item) => {
              const pct = Math.round((item.revenue / maxCategoryRevenue) * 100);
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-zinc-300">
                      {item.category}
                    </span>
                    <span className="text-slate-500 dark:text-zinc-400">
                      ₹{item.revenue.toLocaleString('en-IN')} ({item.orders} orders)
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 p-4 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
            Order Activity by Hour
          </h3>
          <div className="mt-4 flex h-40 items-end gap-2">
            {hourlyVolume.map((slot) => {
              const heightPct = Math.max(8, Math.round((slot.orders / maxHourlyOrders) * 100));
              const isPeak = slot.hourLabel === peakHour;
              return (
                <div
                  key={slot.hourLabel}
                  className="flex flex-1 flex-col items-center gap-1.5"
                  title={`${slot.hourLabel}: ${slot.orders} orders`}
                >
                  <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">
                    {slot.orders}
                  </span>
                  <div className="flex h-28 w-full items-end rounded-md bg-slate-100 p-0.5 dark:bg-zinc-800">
                    <div
                      className={`w-full rounded ${isPeak ? 'bg-amber-500' : 'bg-teal-600/85'}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    {slot.hourLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminAnalyticsPanel;
