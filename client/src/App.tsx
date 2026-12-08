import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { CreateListingModal } from './components/CreateListingModal';
import { useAuthStore } from './stores/useAuthStore';
import { SocketProvider } from './context/SocketContext';
import { Toaster } from 'sonner';
import { LoadingSpinner } from './components/LoadingSpinner';

const MarketplacePage = lazy(() =>
  import('./pages/MarketplacePage').then((module) => ({ default: module.MarketplacePage }))
);
const NoticesPage = lazy(() =>
  import('./pages/NoticesPage').then((module) => ({ default: module.NoticesPage }))
);
const OrdersPage = lazy(() =>
  import('./pages/OrdersPage').then((module) => ({ default: module.OrdersPage }))
);
const MessagesPage = lazy(() =>
  import('./pages/MessagesPage').then((module) => ({ default: module.MessagesPage }))
);
const OffersPage = lazy(() =>
  import('./pages/OffersPage').then((module) => ({ default: module.OffersPage }))
);
const ResidentDashboardPage = lazy(() =>
  import('./pages/ResidentDashboardPage').then((module) => ({
    default: module.ResidentDashboardPage
  }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((module) => ({ default: module.AuthPage }))
);

export const App: React.FC = () => {
  const { init, isLoading, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<string>('marketplace');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    init();
  }, [init]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-teal-600 animate-pulse flex items-center justify-center text-white font-bold text-xl">
          CM
        </div>
        <p className="text-sm font-semibold text-zinc-500">
          Connecting to Green Meadows Society Network...
        </p>
      </div>
    );
  }

  if (!user || isAuthModalOpen) {
    return (
      <Suspense fallback={<LoadingSpinner />}>
        <AuthPage
          onSuccess={(portal) => {
            setIsAuthModalOpen(false);
            if (portal === 'admin') {
              setActiveTab('admin');
            } else {
              setActiveTab('resident_hub');
            }
          }}
          defaultPortal={user?.role === 'committee_admin' ? 'admin' : 'resident'}
        />
      </Suspense>
    );
  }

  return (
    <SocketProvider>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200">
        <Toaster position="top-right" richColors closeButton />

        {/* Global Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          openCreateModal={() => setIsCreateModalOpen(true)}
          openAuthModal={() => setIsAuthModalOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <Suspense fallback={<LoadingSpinner />}>
            {activeTab === 'marketplace' && (
              <MarketplacePage
                key={refreshTrigger}
                openCreateModal={() => setIsCreateModalOpen(true)}
                onNavigateToOrders={() => setActiveTab('orders')}
              />
            )}

            {activeTab === 'resident_hub' && (
              <ResidentDashboardPage
                key={`hub-${refreshTrigger}`}
                openCreateModal={() => setIsCreateModalOpen(true)}
                onNavigateToOrders={() => setActiveTab('orders')}
                onNavigateToMarketplace={() => setActiveTab('marketplace')}
              />
            )}

            {activeTab === 'notices' && <NoticesPage />}

            {activeTab === 'orders' && <OrdersPage />}

            {activeTab === 'offers' && (
              <OffersPage onNavigateToOrders={() => setActiveTab('orders')} />
            )}

            {activeTab === 'chat' && <MessagesPage />}

            {activeTab === 'admin' && <AdminDashboardPage />}
          </Suspense>
        </main>

        {/* Create Listing Modal */}
        <CreateListingModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            setRefreshTrigger((prev) => prev + 1);
            setActiveTab('marketplace');
          }}
        />

        {/* Floating Mobile Bottom Navigation */}
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </SocketProvider>
  );
};

export default App;
