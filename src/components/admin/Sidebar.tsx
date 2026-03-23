import { useState } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {
  FiHome,
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiList,
  FiMail,
  FiEye,
  FiX,
  FiAlertCircle,
} from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";

export default function AdminSidebar({ closeSidebar }: { closeSidebar: () => void }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const navItems = [
    { to: "/admin", icon: FiHome, label: "Dashboard", end: true },
    { to: "/admin/products", icon: FiList, label: "Products" },
    { to: "/admin/orders", icon: FiShoppingCart, label: "Orders" },
    { to: "/admin/preview", icon: FiEye, label: "Shop Preview" },
    { to: "/admin/newsletter", icon: FiMail, label: "Newsletter" },
    { to: "/admin/users", icon: FiUsers, label: "Users" },
    { to: "/admin/settings", icon: FiSettings, label: "Settings" },
  ];

  const confirmLogout = async () => {
    try {
      await signOut();
      navigate("/", { replace: true });
      window.location.reload();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  return (
    <>
      <div className="h-full flex flex-col bg-gradient-to-b from-neutral-50 via-white 50/60 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 border-r border-neutral-200/80 dark:border-neutral-800 transition-all duration-300">
        {/* Logo Section */}
      <div className="p-6 md:p-3 border-b border-neutral-200/80 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 md:w-9 md:h-9 bg-gradient-to-br from-primary-700 to-primary-800 rounded-xl flex items-center justify-center shadow-lg ring-1 ring-white/40">
            <FiPackage className="h-6 w-6 text-white" />
          </div>
          <div className="block md:hidden lg:block">
            <h1 className="text-xl font-serif font-bold bg-gradient-to-r from-primary-700 to-primary-800 dark:from-primary-400 dark:to-primary-400 bg-clip-text text-transparent">
              Admin
            </h1>
            <p className="text-[11px] tracking-[0.18em] uppercase text-neutral-500 dark:text-neutral-400">
              Store Manager
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={closeSidebar}
          className="md:hidden p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
          aria-label="Close sidebar"
        >
          <FiX className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 md:px-1 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={closeSidebar}
            className={({ isActive }) => `
              group flex items-center md:justify-center lg:justify-start md:space-x-0 lg:space-x-3 md:px-0 lg:px-2 py-2 md:py-2.5 md:w-10 md:h-10 md:mx-auto lg:mx-0 lg:w-full md:rounded-xl rounded-lg transition-all duration-200 font-medium border-l-2 md:border-l-0 lg:border-l-2
              ${
                isActive
                  ? "bg-white/90 dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-soft border-primary-500"
                  : "border-transparent text-neutral-600 dark:text-neutral-400 hover:bg-white/70 dark:hover:bg-neutral-800/70 hover:text-neutral-900 dark:hover:text-neutral-200"
              }
            `}
          >
            <span className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg bg-neutral-100/70 dark:bg-neutral-800/70">
              <item.icon className="h-4 w-4 text-primary-700 dark:text-primary-400" />
            </span>
            <span className="hidden md:flex lg:flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/70 group-hover:bg-neutral-100 dark:group-hover:bg-neutral-800">
              <item.icon className="h-5 w-5 md:h-6 md:w-6 text-primary-700 dark:text-primary-400" />
            </span>
            <span className="text-xs sm:text-sm block md:hidden lg:inline whitespace-nowrap">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Logout button */}
      <div className="p-3 md:p-2 border-t border-neutral-200/80 dark:border-neutral-800 bg-transparent">
        <button
          onClick={handleLogoutClick}
          className="group flex items-center md:justify-center lg:justify-start md:space-x-0 lg:space-x-3 px-3 md:px-0 lg:px-2 py-2 md:py-2.5 w-full rounded-xl md:w-10 md:h-10 md:mx-auto lg:mx-0 lg:w-full transition-all duration-200 font-medium text-xs sm:text-sm border-l-2 border-transparent hover:border-red-400 text-red-600 dark:text-red-400 hover:bg-white/70 dark:hover:bg-neutral-800/70"
        >
          <span className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg bg-neutral-100/70 dark:bg-neutral-800/70">
            <FiLogOut className="h-4 w-4 text-red-600 dark:text-red-400" />
          </span>
          <span className="hidden md:flex lg:flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/70 group-hover:bg-neutral-100 dark:group-hover:bg-neutral-800">
            <FiLogOut className="h-5 w-5 md:h-6 md:w-6 text-red-600 dark:text-red-400" />
          </span>
          <span className="block md:hidden lg:inline">Logout</span>
        </button>
      </div>
    </div>

      {/* Logout Confirmation Modal - ENHANCED */}
      {isLogoutModalOpen && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsLogoutModalOpen(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in border border-primary-100">
            <div className="flex items-start space-x-4">
              <div className="shrink-0">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                  <FiAlertCircle className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Confirm Logout
                </h3>
                <p className="text-sm text-gray-600 mb-8 leading-relaxed">
                  Are you sure you want to log out? You'll need to log in again
                  to access the admin panel.
                </p>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setIsLogoutModalOpen(false)}
                    className="px-6 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:shadow-md"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmLogout}
                    className="relative group px-6 py-2.5 text-sm font-semibold text-white rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 transition-transform duration-300 group-hover:scale-105"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <span className="relative">Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
