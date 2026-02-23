import { useState } from "react";
import { Outlet, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import UserSidebar from "../components/UserSidebar";
import MobileBottomNav from "../components/MobileBottomNav";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { FiMenu, FiShoppingCart } from "react-icons/fi";

export default function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { cartCount } = useCart();
  const { profile, user } = useAuth();
  const displayName = profile?.full_name || user?.displayName || "there";

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Desktop Navbar (lg+) */}
      <div className="hidden lg:block">
        <Navbar />
      </div>

      {/* Mobile Header (sm) */}
      <div className="flex md:hidden bg-white border-b items-center justify-between px-2 py-2 shadow-sm gap-2">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex-shrink-0 p-3 hover:bg-indigo-50 rounded-lg active:bg-indigo-100 transition-colors"
          aria-label="Open menu"
        >
          <FiMenu className="w-7 h-7 text-indigo-600" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 flex-1 text-center">
          Nafi's Apparel
        </h1>
      </div>

      {/* Medium/Tablet Header with Hamburger (md-lg) */}
      <div className="hidden md:flex lg:hidden bg-white border-b items-center justify-between px-2 py-2 shadow-sm gap-2">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex-shrink-0 p-3 hover:bg-indigo-50 rounded-lg active:bg-indigo-100 transition-colors"
          aria-label="Open menu"
        >
          <FiMenu className="w-7 h-7 text-indigo-600" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 flex-1 text-center">
          Nafi's Apparel
        </h1>
        <Link
          to="/cart"
          className="relative flex-shrink-0 p-3 hover:bg-indigo-50 rounded-lg active:bg-indigo-100 transition-colors"
          aria-label="Open cart"
        >
          <FiShoppingCart className="w-7 h-7 text-indigo-600" />
          {cartCount > 0 && (
            <span className="absolute top-1 right-1 bg-indigo-600 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </Link>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar (mobile + tablet only, NOT on desktop) */}
        <div className="lg:hidden">
          <UserSidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        </div>

        {/* Sidebar Overlay (mobile + tablet) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-600 via-indigo-500 to-amber-500 shadow-md">
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
              <div className="absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
              <div className="relative px-5 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-widest text-white/80">
                    Welcome back
                  </p>
                  <h2 className="text-lg sm:text-xl font-semibold text-white">
                    {displayName}, your next favorite look is waiting.
                  </h2>
                  <p className="text-sm text-white/90">
                    Fresh drops, bold deals, and styles made for you.
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  Shop now
                </Link>
              </div>
            </div>
          </div>
          <Outlet />
          {/* Mobile Bottom Navigation (mobile only) */}
          <div className="md:hidden">
            <MobileBottomNav />
          </div>
        </main>
      </div>
    </div>
  );
}
