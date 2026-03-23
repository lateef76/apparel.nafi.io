// src/components/admin/Header.jsx
import { FiMenu, FiUser } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";

export default function AdminHeader({ toggleSidebar }: { toggleSidebar: () => void }) {
  const { profile } = useAuth();

  return (
    <header className="bg-white shadow-soft border-b border-neutral-200 sticky top-0 z-30 transition-colors duration-300">
      <div className="px-4 h-16 flex items-center justify-between">
        {/* Left section */}
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-neutral-100 text-neutral-600"
          >
            <FiMenu className="h-5 w-5" />
          </button>
          <h2 className="text-lg font-medium text-neutral-800 hidden sm:block">
            Welcome back, {profile?.full_name?.split(" ")[0] || "Admin"}
          </h2>
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-3">
          {/* User menu */}
          <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-neutral-100">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-primary-900 rounded-full flex items-center justify-center">
              <FiUser className="h-4 w-4 text-white" />
            </div>
            <span className="hidden sm:block text-sm font-medium text-neutral-700">
              {profile?.full_name || "Admin"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
