import React, { useEffect } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { DepartmentBar } from './components/DepartmentBar';
import { HeroBanner } from './components/HeroBanner';
import { ProductGrid } from './components/ProductGrid';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { CustomerProfileModal } from './components/CustomerProfileModal';
import { AdminDashboard } from './components/AdminDashboard';
import { SellerDashboard } from './components/SellerDashboard';
import { AiConcierge } from './components/AiConcierge';
import { ToastContainer } from './components/ToastContainer';
import { testConnection } from './lib/firebase';

const AppContent: React.FC = () => {
  const { activeView, searchQuery } = useShop();

  useEffect(() => {
    // Validate connection to Firestore on boot
    testConnection().then(connected => {
      if (connected) {
        console.log('Firebase Firestore verified and connected successfully.');
      }
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-orange-500 selection:text-white">
      {/* Universal Top Navigation */}
      <Navbar />

      {activeView === 'store' ? (
        <main className="flex-1">
          <DepartmentBar />
          {!searchQuery && <HeroBanner />}
          <ProductGrid />
          <Footer />
        </main>
      ) : activeView === 'admin' ? (
        <main className="flex-1">
          <AdminDashboard />
        </main>
      ) : (
        <main className="flex-1">
          <SellerDashboard />
        </main>
      )}

      {/* Global Interactive Modals & Drawers */}
      <ProductDetailModal />
      <CartDrawer />
      <CheckoutModal />
      <OrderTrackingModal />
      <CustomerProfileModal />
      <AiConcierge />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <AppContent />
    </ShopProvider>
  );
}
