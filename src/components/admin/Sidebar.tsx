// src/components/admin/Sidebar.jsx
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {
  FiHome,
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiPlusCircle,
  FiList,
  FiMail,
  FiEye,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";

export default function AdminSidebar({ closeSidebar }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: "/admin", icon: FiHome, label: "Dashboard", end: true },
    { to: "/admin/products", icon: FiList, label: "Products" },
    { to: "/admin/products/create", icon: FiPlusCircle, label: "Add Product" },
    { to: "/admin/orders", icon: FiShoppingCart, label: "Orders" },
    { to: "/admin/preview", icon: FiEye, label: "Shop Preview" },
    { to: "/admin/newsletter", icon: FiMail, label: "Newsletter" },
    { to: "/admin/users", icon: FiUsers, label: "Users" },
    { to: "/admin/settings", icon: FiSettings, label: "Settings" },
  ];

  const handleLogout = async () => {
    if (!confirm("Are you sure you want to log out?")) {
      return;
    }
    try {
      await signOut();
      navigate("/", { replace: true });
      window.location.reload();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-neutral-50 via-white to-indigo-50/60 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 border-r border-neutral-200/80 dark:border-neutral-800 transition-all duration-300">
      {/* Logo Section */}
      <div className="p-6 md:p-3 border-b border-neutral-200/80 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 md:w-9 md:h-9 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg ring-1 ring-white/40">
            <FiPackage className="h-6 w-6 text-white" />
          </div>
          <div className="block md:hidden lg:block">
            <h1 className="text-xl font-serif font-bold bg-gradient-to-r from-indigo-600 to-indigo-700 dark:from-indigo-400 dark:to-indigo-300 bg-clip-text text-transparent">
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
                  ? "bg-white/90 dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-soft border-indigo-500"
                  : "border-transparent text-neutral-600 dark:text-neutral-400 hover:bg-white/70 dark:hover:bg-neutral-800/70 hover:text-neutral-900 dark:hover:text-neutral-200"
              }
            `}
          >
            <span className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg bg-neutral-100/70 dark:bg-neutral-800/70">
              <item.icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            </span>
            <span className="hidden md:flex lg:flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/70 group-hover:bg-neutral-100 dark:group-hover:bg-neutral-800">
              <item.icon className="h-5 w-5 md:h-6 md:w-6 text-indigo-600 dark:text-indigo-400" />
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
          onClick={() => {
            handleLogout();
            closeSidebar();
          }}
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
  );
}
