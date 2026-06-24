import React from "react";
import { AppProvider, useApp } from "./context/AppContext.tsx";
import { Header } from "./components/Header.tsx";
import { Footer } from "./components/Footer.tsx";
import { Toast } from "./components/Toast.tsx";

// Pages
import { HomePage } from "./pages/HomePage.tsx";
import { ProductsPage } from "./pages/ProductsPage.tsx";
import { ProductDetailsPage } from "./pages/ProductDetailsPage.tsx";
import { ComparePage } from "./pages/ComparePage.tsx";
import { CartPage } from "./pages/CartPage.tsx";
import { WishlistPage } from "./pages/WishlistPage.tsx";
import { CheckoutPage } from "./pages/CheckoutPage.tsx";
import { ProfilePage } from "./pages/ProfilePage.tsx";
import { AdminPage } from "./pages/AdminPage.tsx";

// Animations
import { motion, AnimatePresence } from "motion/react";

const MainLayout: React.FC = () => {
  const { currentView } = useApp();

  const renderCurrentView = () => {
    switch (currentView) {
      case "home":
        return <HomePage />;
      case "products":
        return <ProductsPage />;
      case "product-details":
        return <ProductDetailsPage />;
      case "compare":
        return <ComparePage />;
      case "cart":
        return <CartPage />;
      case "wishlist":
        return <WishlistPage />;
      case "checkout":
        return <CheckoutPage />;
      case "profile":
      case "orders":
        return <ProfilePage />;
      case "admin":
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/40 text-gray-900 selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Ambient glass blur orbs in background */}
      <div className="absolute top-[-10%] left-[-10%] w-[45rem] h-[45rem] rounded-full bg-gradient-to-tr from-sky-300/15 to-indigo-400/20 blur-3xl pointer-events-none -z-10 animate-float-slow"></div>
      <div className="absolute top-[40%] right-[-15%] w-[50rem] h-[50rem] rounded-full bg-gradient-to-br from-violet-300/15 to-rose-400/15 blur-3xl pointer-events-none -z-10 animate-float-reverse"></div>
      <div className="absolute bottom-[-10%] left-[15%] w-[40rem] h-[40rem] rounded-full bg-gradient-to-tr from-blue-300/15 to-teal-200/15 blur-3xl pointer-events-none -z-10 animate-float-slow"></div>

      {/* Navigation header */}
      <Header />

      {/* Main viewport with animated transition paths */}
      <main className="flex-grow relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="w-full h-full"
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Dynamic Action Trigger Popups */}
      <Toast />

      {/* Footer copyright and warranty notes */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
