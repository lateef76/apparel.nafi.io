// src/components/MobileBottomNav.jsx
// src/components/MobileBottomNav.jsx
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import {
  FiShoppingBag,
  FiShoppingCart,
  FiPackage,
  FiUser,
  FiHeart,
} from "react-icons/fi";

export default function MobileBottomNav() {
  const location = useLocation();
  const { profile } = useAuth();
  const { cartCount } = useCart();

  if (!profile) {
    return null;
  }

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-primary-100 shadow-2xl md:hidden z-40">
      <div className="flex justify-around items-center h-16 px-2">
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
            isActive("/shop")
              ? "text-primary-600 bg-gradient-to-t from-primary-50 to-transparent"
              : "text-gray-600 hover:text-primary-600"
          }`}
        >
          <FiShoppingBag className="h-6 w-6" />
          <span className="text-xs font-semibold">Shop</span>
        </Link>

        <Link
          to="/cart"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 relative transition-all duration-300 ${
            isActive("/cart")
              ? "text-primary-600 bg-gradient-to-t from-primary-50 to-transparent"
              : "text-gray-600 hover:text-primary-600"
          }`}
        >
          <div className="relative">
            <FiShoppingCart className="h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-xs font-semibold">Cart</span>
        </Link>
        
        <Link
          to="/wishlist"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
            isActive("/wishlist")
              ? "text-primary-600 bg-gradient-to-t from-primary-50 to-transparent"
              : "text-gray-600 hover:text-primary-600"
          }`}
        >
          <FiHeart className="h-6 w-6" />
          <span className="text-xs font-semibold">Liked</span>
        </Link>

        <Link
          to="/orders"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
            isActive("/orders") || isActive("/order")
              ? "text-primary-600 bg-gradient-to-t from-primary-50 to-transparent"
              : "text-gray-600 hover:text-primary-600"
          }`}
        >
          <FiPackage className="h-6 w-6" />
          <span className="text-xs font-semibold">Orders</span>
        </Link>

        <Link
          to="/account"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 ${
            isActive("/account")
              ? "text-primary-600 bg-gradient-to-t from-primary-50 to-transparent"
              : "text-gray-600 hover:text-primary-600"
          }`}
        >
          <FiUser className="h-6 w-6" />
          <span className="text-xs font-semibold">Account</span>
        </Link>
      </div>
    </nav>
  );
}
