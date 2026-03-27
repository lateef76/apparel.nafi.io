import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import UserSidebar from "../components/UserSidebar";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { FiMenu, FiShoppingCart, FiHeart } from "react-icons/fi";

export default function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { profile, user } = useAuth();
  const displayName = profile?.full_name || user?.displayName || "there";

  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);

  useEffect(() => {
    if (!user) return;

    const expiryKey = `welcome_expiry_${user.uid}`;
    const savedExpiry = localStorage.getItem(expiryKey);
    const now = Date.now();

    const isNewUser = profile?.created_at 
      ? (Date.now() - new Date(profile.created_at).getTime() < 5 * 60 * 1000) // Within 5 mins of creation
      : false;

    if (savedExpiry) {
      if (now < parseInt(savedExpiry)) {
        setShowWelcomeBanner(true);
        const remaining = parseInt(savedExpiry) - now;
        const timer = setTimeout(() => setShowWelcomeBanner(false), remaining);
        return () => clearTimeout(timer);
      } else {
        setShowWelcomeBanner(false);
      }
    } else {
      // First time seeing it this session
      const duration = isNewUser ? 30 * 60 * 1000 : 2 * 60 * 1000;
      const expiry = now + duration;
      localStorage.setItem(expiryKey, expiry.toString());
      setShowWelcomeBanner(true);
      const timer = setTimeout(() => setShowWelcomeBanner(false), duration);
      return () => clearTimeout(timer);
    }
  }, [user, profile]);

  const showBanner = 
    !location.pathname.startsWith("/product/") && 
    !location.pathname.startsWith("/checkout") && 
    !location.pathname.startsWith("/order") && 
    location.pathname !== "/cart";

  const shouldRenderBanner = showWelcomeBanner && showBanner;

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
          className="flex-shrink-0 p-3 hover:bg-primary-50 rounded-lg active:bg-primary-100 transition-colors"
          aria-label="Open menu"
        >
          <FiMenu className="w-7 h-7 text-primary-700" />
        </button>
        <h1 className="text-xl font-bold flex-1 text-center bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700 bg-clip-text text-transparent drop-shadow-sm">
          Sardius Couture
        </h1>
        <Link
          to="/wishlist"
          className="relative flex-shrink-0 p-3 hover:bg-primary-50 rounded-lg active:bg-primary-100 transition-colors"
          aria-label="Open wishlist"
        >
          <FiHeart className="w-7 h-7 text-primary-700" />
          {wishlistCount > 0 && (
            <span className="absolute top-1 right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
        </Link>
      </div>

      {/* Medium/Tablet Header with Hamburger (md-lg) */}
      <div className="hidden md:flex lg:hidden bg-white border-b items-center justify-between px-2 py-2 shadow-sm gap-2">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex-shrink-0 p-3 hover:bg-primary-50 rounded-lg active:bg-primary-100 transition-colors"
          aria-label="Open menu"
        >
          <FiMenu className="w-7 h-7 text-primary-700" />
        </button>
        <h1 className="text-xl font-bold flex-1 text-center bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700 bg-clip-text text-transparent drop-shadow-sm">
          Sardius Couture
        </h1>
        <Link
          to="/wishlist"
          className="relative flex-shrink-0 p-3 hover:bg-primary-50 rounded-lg active:bg-primary-100 transition-colors"
          aria-label="Open wishlist"
        >
          <FiHeart className="w-7 h-7 text-primary-700" />
          {wishlistCount > 0 && (
            <span className="absolute top-1 right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
        </Link>
        <Link
          to="/cart"
          className="relative flex-shrink-0 p-3 hover:bg-primary-50 rounded-lg active:bg-primary-100 transition-colors"
          aria-label="Open cart"
        >
          <FiShoppingCart className="w-7 h-7 text-primary-700" />
          {cartCount > 0 && (
            <span className="absolute top-1 right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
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
        <main className="flex-1 overflow-auto pb-20">
          {shouldRenderBanner && (
            <div className="px-4 sm:px-6 lg:px-8 pt-4">
              <div className="relative overflow-hidden rounded-2xl border border-primary-100/50 bg-gradient-to-r from-primary-700/80 via-primary-600/80 to-primary-500/80 shadow-md backdrop-blur-sm animate-fade-in">
                <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
                <div className="absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
                <div className="relative px-5 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-white">
                      Welcome, {displayName}
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
