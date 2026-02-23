// src/components/MobileBottomNav.jsx
// src/components/MobileBottomNav.jsx
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useState } from "react";
import {
  FiShoppingBag,
  FiShoppingCart,
  FiPackage,
  FiUser,
} from "react-icons/fi";

export default function MobileBottomNav() {
  const location = useLocation();
  const { profile } = useAuth();
  const { cartCount } = useCart();
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  if (!profile) {
    return null;
  }

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-indigo-100 shadow-2xl md:hidden z-40">
      <div className="flex justify-around items-center h-16 px-2">
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
            isActive("/shop")
              ? "text-indigo-600 bg-gradient-to-t from-indigo-50 to-transparent"
              : "text-gray-600 hover:text-indigo-600"
          }`}
        >
          <FiShoppingBag className="h-6 w-6" />
          <span className="text-xs font-semibold">Shop</span>
        </Link>

        <Link
          to="/cart"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 relative transition-all duration-300 ${
            isActive("/cart")
              ? "text-indigo-600 bg-gradient-to-t from-indigo-50 to-transparent"
              : "text-gray-600 hover:text-indigo-600"
          }`}
        >
          <div className="relative">
            <FiShoppingCart className="h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-gradient-to-r from-indigo-600 to-amber-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-xs font-semibold">Cart</span>
        </Link>

        <Link
          to="/orders"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
            isActive("/orders") || isActive("/order")
              ? "text-indigo-600 bg-gradient-to-t from-indigo-50 to-transparent"
              : "text-gray-600 hover:text-indigo-600"
          }`}
        >
          <FiPackage className="h-6 w-6" />
          <span className="text-xs font-semibold">Orders</span>
        </Link>

        {/* Account Button - Relative positioning for dropdown */}
        <div className="relative w-full h-full">
          <button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
              isActive("/account")
                ? "text-indigo-600 bg-gradient-to-t from-indigo-50 to-transparent"
                : "text-gray-600 hover:text-indigo-600"
            }`}
          >
            <FiUser className="h-6 w-6" />
            <span className="text-xs font-semibold">Account</span>
          </button>

          {/* Account Dropdown Menu */}
          {showAccountMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowAccountMenu(false)}
              />
              <div className="absolute bottom-full right-0 mb-2 bg-white border border-indigo-200 rounded-lg shadow-lg z-40">
                <Link
                  to="/account"
                  className="block w-full px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 transition-colors"
                  onClick={() => setShowAccountMenu(false)}
                >
                  My Account
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
