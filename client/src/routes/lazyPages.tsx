import React, { Suspense } from 'react';

export const LazyMarketplacePage = React.lazy(() =>
  import('../pages/MarketplacePage').then((m) => ({ default: m.MarketplacePage }))
);
export const LazyOrdersPage = React.lazy(() =>
  import('../pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
export const LazyMessagesPage = React.lazy(() =>
  import('../pages/MessagesPage').then((m) => ({ default: m.MessagesPage }))
);
export const LazyNoticesPage = React.lazy(() =>
  import('../pages/NoticesPage').then((m) => ({ default: m.NoticesPage }))
);
export const LazyOffersPage = React.lazy(() =>
  import('../pages/OffersPage').then((m) => ({ default: m.OffersPage }))
);
export const LazyResidentDashboardPage = React.lazy(() =>
  import('../pages/ResidentDashboardPage').then((m) => ({ default: m.ResidentDashboardPage }))
);
export const LazyAdminDashboardPage = React.lazy(() =>
  import('../pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
export const LazyAuthPage = React.lazy(() =>
  import('../pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);

export const RouteChunkFallback: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[40vh] items-center justify-center p-6"
  >
    <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
      <span>Loading view...</span>
    </div>
  </div>
);

export function createLazyRoute<T extends React.ComponentType<any>>(
  loader: () => Promise<{ default: T }>
): React.FC<React.ComponentProps<T>> {
  const LazyComponent = React.lazy(loader);
  const WrappedRoute: React.FC<React.ComponentProps<T>> = (props) => (
    <Suspense fallback={<RouteChunkFallback />}>
      <LazyComponent {...props} />
    </Suspense>
  );
  return WrappedRoute;
}
