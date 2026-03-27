import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import {
  FiShoppingBag,
  FiPackage,
  FiLogOut,
  FiX,
  FiAlertCircle,
  FiSearch,
  FiHeart,
  FiUser,
  FiHome,
} from "react-icons/fi";
import { FaUserShield } from "react-icons/fa";

export default function UserSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { signOut, profile } = useAuth();
  useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const isActive = (path: string) => {
    if (path === "/shop") {
      return (
        location.pathname === "/shop" ||
        location.pathname === "/product" ||
        location.pathname.startsWith("/product/")
      );
    }
    return location.pathname === path;
  };

  const navLinks = [
    { path: "/shop", label: "Shop", icon: FiShoppingBag },
    ...(profile ? [{ path: "/search", label: "Search", icon: FiSearch }] : [{ path: "/", label: "Home", icon: FiHome }]),
    { path: "/wishlist", label: "Wishlist", icon: FiHeart },
    { path: "/account", label: "Account", icon: FiUser },
    { path: "/orders", label: "My Orders", icon: FiPackage },
    ...(profile?.role === 'admin' ? [{ path: "/admin", label: "Admin Panel", icon: FaUserShield }] : []),
  ];

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    setShowLogoutModal(false);
    await signOut();
    navigate("/");
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  return (
    <>
      {/* Sidebar - Fixed Drawer on Medium/Tablet */}
      <div
        className={`
          w-64 bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 flex flex-col h-screen
          fixed top-0 left-0 z-50 transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Header with Brand */}
        <div className="px-4 md:px-6 pt-6 pb-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-center relative min-h-[40px]">
            <span className="font-serif font-bold text-xl bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700 bg-clip-text text-transparent drop-shadow-sm">
              Sardius Couture
            </span>
            <button
              onClick={onClose}
              className="absolute right-0 p-2 hover:bg-gray-100 rounded-lg active:bg-gray-200 transition-colors"
            >
              <FiX className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Sidebar content */}
        <div className="flex flex-col h-full p-4 md:p-5 overflow-y-auto">
          {/* Navigation Links */}
          <nav className="flex-1 space-y-1">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                onClick={onClose}
                className={`
                  flex items-center space-x-3 px-4 py-3 rounded-lg
                  transition-all duration-200 font-medium text-sm
                  ${
                    isActive(path)
                      ? "bg-primary-600 text-white shadow-lg shadow-indigo-200"
                      : "text-gray-700 hover:bg-gray-100 hover:text-primary-700 active:bg-gray-200"
                  }
                `}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          {/* Divider */}
          <div className="my-4 border-t border-gray-200" />

          {/* Logout Button */}
          <button
            onClick={handleLogoutClick}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg
              text-primary-700 hover:bg-primary-50 active:bg-primary-100 transition-all duration-200
              border border-primary-200 border-opacity-50 font-medium text-sm
              hover:border-primary-300 hover:border-opacity-100"
          >
            <FiLogOut className="w-5 h-5 flex-shrink-0" />
            <span>Logout</span>
          </button>

          {/* Footer text */}
          <div className="mt-6 pt-4 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500 mb-1">© 2024 Sardius Couture</p>
            <p className="text-xs text-gray-400">Fashion Forward</p>
          </div>
        </div>
      </div>

      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleCancelLogout}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fade-in border border-primary-100">
            <div className="flex items-start space-x-4">
              <div className="shrink-0">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <FiAlertCircle className="h-6 w-6 text-primary-700" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Confirm Logout
                </h3>
                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                  Are you sure you want to log out? You'll need to log in again
                  to access your account and place orders.
                </p>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleCancelLogout}
                    className="px-5 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmLogout}
                    className="relative group px-5 py-2 text-sm font-semibold text-white rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-500 transition-transform duration-300 group-hover:scale-105"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <span className="relative">Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
