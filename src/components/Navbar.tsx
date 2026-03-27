// src/components/Navbar.jsx
import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import {
  FiShoppingCart,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiShoppingBag,
  FiHome,
  FiAlertCircle,
  FiSearch,
  FiPackage,
  FiInfo,
  FiHeart,
} from "react-icons/fi";
import { FaUserShield } from "react-icons/fa";
import { useSettings } from "../hooks/useSettings";
import logoNavbar from "../assets/logo_navbar.png";

export default function Navbar() {
  const { storeSettings } = useSettings();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { profile, signOut, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogoutClick = () => {
    closeMenu();
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    setShowLogoutModal(false);
    await signOut();
    window.location.href = "/";
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  return (
    <>
      <nav className="bg-gradient-to-r from-white via-white to-primary-50 shadow-md sticky top-0 z-50 border-b border-primary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo with icon */}
            <Link
              to={profile ? "/shop" : "/"}
              className="flex items-center space-x-3 group py-2"
              onClick={closeMenu}
            >
              <img
                src={storeSettings?.logoUrl || logoNavbar}
                alt={storeSettings?.storeName || "Sardius Couture"}
                className="h-11 lg:h-13 w-auto object-contain drop-shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-md"
              />
            </Link>

            {/* Desktop Navigation - Hidden on Mobile/Tablet */}
            <div className="hidden lg:flex items-center space-x-6">
              <NavLinks
                isAdmin={isAdmin}
                cartCount={cartCount}
                isLoggedIn={!!profile}
              />
              <AuthButtons
                profile={profile}
                onLogoutClick={handleLogoutClick}
              />
            </div>

            {/* Mobile/Tablet Action Icons & Menu Button - Hidden on Desktop */}
            <div className="flex lg:hidden items-center space-x-2">
              <NavLink
                to="/cart"
                className="p-2 text-gray-600 hover:text-primary-700 relative group"
                onClick={closeMenu}
              >
                <FiShoppingCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 bg-gradient-to-r from-primary-700 to-primary-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow-sm">
                    {cartCount}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/wishlist"
                className="p-2 text-gray-600 hover:text-primary-700 relative group"
                onClick={closeMenu}
              >
                <FiHeart className="h-6 w-6" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 bg-gradient-to-r from-primary-700 to-primary-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow-sm border border-white">
                    {wishlistCount}
                  </span>
                )}
              </NavLink>

              <button
                onClick={toggleMenu}
                className="p-2 rounded-md text-gray-600 hover:text-primary-700 hover:bg-gray-50 focus:outline-none transition-colors"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? (
                  <FiX className="h-6 w-6" />
                ) : (
                  <FiMenu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Navigation Menu */}
          {isMenuOpen && (
            <div className="lg:hidden py-4 border-t border-gray-100 animate-slide-in overflow-y-auto max-h-[calc(100vh-64px)]">
              <div className="flex flex-col space-y-1">
                {/* Home Always */}
                <Link
                  to={profile ? "/shop" : "/"}
                  className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                  onClick={closeMenu}
                >
                  <FiHome className="h-5 w-5 text-primary-700" />
                  <span>Home</span>
                </Link>

                {/* Shop Always */}
                <Link
                  to="/shop"
                  className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                  onClick={closeMenu}
                >
                  <FiShoppingBag className="h-5 w-5 text-primary-700" />
                  <span>Shop</span>
                </Link>

                {profile ? (
                  // Authenticated Mobile Links
                  <>
                    <Link
                      to="/search"
                      className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                      onClick={closeMenu}
                    >
                      <FiSearch className="h-5 w-5 text-primary-700" />
                      <span>Search</span>
                    </Link>

                    <Link
                      to="/wishlist"
                      className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                      onClick={closeMenu}
                    >
                      <FiHeart className="h-5 w-5 text-primary-700" />
                      <span>Favourites</span>
                    </Link>

                    <Link
                      to="/orders"
                      className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                      onClick={closeMenu}
                    >
                      <FiPackage className="h-5 w-5 text-primary-700" />
                      <span>My Orders</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                        onClick={closeMenu}
                      >
                        <FaUserShield className="h-5 w-5 text-primary-700" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <div className="pt-4 mt-4 border-t border-gray-100 space-y-2">
                      <Link
                        to="/account"
                        className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                        onClick={closeMenu}
                      >
                        <div className="w-8 h-8 bg-gradient-to-br from-primary-700 to-primary-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                          {profile?.full_name?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <span>My Account</span>
                      </Link>

                      <button
                        onClick={handleLogoutClick}
                        className="w-full text-red-600 hover:bg-red-50 px-4 py-3 flex items-center space-x-3 rounded-lg transition-all font-semibold"
                      >
                        <FiLogOut className="h-5 w-5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </>
                ) : (
                  // Guest Mobile Links
                  <>
                    <Link
                      to="/about"
                      className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold"
                      onClick={closeMenu}
                    >
                      <FiInfo className="h-5 w-5 text-primary-700" />
                      <span>About Us</span>
                    </Link>

                    <div className="pt-4 mt-4 border-t border-gray-100 flex flex-col space-y-3">
                      <Link
                        to="/login"
                        className="text-gray-800 hover:text-primary-700 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-primary-50 transition-all font-semibold border border-gray-100 justify-center"
                        onClick={closeMenu}
                      >
                        <FiUser className="h-5 w-5 text-primary-700" />
                        <span>Login</span>
                      </Link>
                      <Link
                        to="/register"
                        className="relative group text-white px-4 py-3 rounded-lg text-center transition-all duration-300 flex items-center justify-center space-x-2 font-semibold overflow-hidden"
                        onClick={closeMenu}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-500"></div>
                        <span className="relative flex items-center space-x-2">
                          <FiUser className="h-5 w-5" />
                          <span>Sign Up</span>
                        </span>
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Logout Confirmation Modal - ENHANCED */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleCancelLogout}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in border border-primary-100">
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
                <p className="text-sm text-gray-600 mb-8 leading-relaxed">
                  Are you sure you want to log out? You'll need to log in again
                  to access your account and place orders.
                </p>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleCancelLogout}
                    className="px-6 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:shadow-md"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmLogout}
                    className="relative group px-6 py-2.5 text-sm font-semibold text-white rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg"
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

// Desktop Navigation Links
function NavLinks({
  isAdmin,
  cartCount,
  isLoggedIn,
}: {
  isAdmin: boolean;
  cartCount: number;
  isLoggedIn: boolean;
}) {
  const { wishlistCount } = useWishlist();
  const linkBase =
    "flex items-center space-x-1 transition-all duration-300 text-sm font-semibold relative group";
  const linkUnderline =
    "absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-primary-700 to-primary-500 transition-all duration-300";
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `${linkBase} ${
      isActive ? "text-primary-700" : "text-gray-700 hover:text-primary-700"
    }`;
  return (
    <>
      {!isLoggedIn && (
        <NavLink to="/" className={navClass}>
          <FiHome className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>Home</span>
          <span
            className={`${linkUnderline} ${isLoggedIn ? "" : "group-hover:w-full w-0"}`}
          ></span>
        </NavLink>
      )}

      {!isLoggedIn && (
        <NavLink to="/about" className={navClass}>
          <FiInfo className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>About</span>
          <span
            className={`${linkUnderline} ${"group-hover:w-full w-0"}`}
          ></span>
        </NavLink>
      )}

      <NavLink to="/shop" className={navClass}>
        <FiShoppingBag className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>Shop</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
      </NavLink>

      {isLoggedIn && (
        <NavLink to="/search" className={navClass}>
          <FiSearch className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>Search</span>
          <span
            className={`${linkUnderline} ${"group-hover:w-full w-0"}`}
          ></span>
        </NavLink>
      )}

      <NavLink to="/cart" className={navClass}>
        <FiShoppingCart className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>Cart</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
        {cartCount > 0 && (
          <span className="absolute -top-3 -right-3 bg-gradient-to-r from-primary-700 to-primary-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce shadow-lg">
            {cartCount}
          </span>
        )}
      </NavLink>

      {isLoggedIn && (
        <NavLink to="/wishlist" className={navClass}>
          <FiHeart className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>Favourites</span>
          <span
            className={`${linkUnderline} ${"group-hover:w-full w-0"}`}
          ></span>
          {wishlistCount > 0 && (
            <span className="absolute -top-3 -right-3 bg-gradient-to-r from-primary-700 to-primary-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce shadow-lg">
              {wishlistCount}
            </span>
          )}
        </NavLink>
      )}

      {isLoggedIn && (
        <NavLink to="/orders" className={navClass}>
          <FiPackage className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>Orders</span>
          <span
            className={`${linkUnderline} ${"group-hover:w-full w-0"}`}
          ></span>
        </NavLink>
      )}

      {isAdmin && (
        <NavLink to="/admin" className={navClass}>
          <FaUserShield className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>Admin</span>
          <span
            className={`${linkUnderline} ${"group-hover:w-full w-0"}`}
          ></span>
        </NavLink>
      )}
    </>
  );
}

// Desktop Auth Buttons
function AuthButtons({
  profile,
  onLogoutClick,
}: {
  profile: any;
  onLogoutClick: () => void;
}) {
  if (profile) {
    return (
      <div className="flex items-center space-x-4 ml-8 pl-8 border-l border-primary-200">
        <Link
          to="/account"
          className="text-sm text-gray-600 flex items-center space-x-2 bg-gradient-to-r from-primary-50 to-yellow-50 px-4 py-2 rounded-full border border-primary-200 hover:border-primary-400 hover:shadow-sm transition-all duration-300 group/profile"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-primary-700 to-primary-500 rounded-full flex items-center justify-center text-white font-bold text-xs group-hover/profile:scale-110 transition-transform">
            {profile?.full_name?.charAt(0).toUpperCase() || "U"}
          </div>
          <span className="font-semibold text-gray-800">Account</span>
        </Link>
        <button
          onClick={onLogoutClick}
          className="relative group px-4 py-2 text-sm font-semibold text-white rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-500 transition-transform duration-300 group-hover:scale-110"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center space-x-2">
            <FiLogOut className="h-4 w-4 transition-transform group-hover:scale-125" />
            <span>Logout</span>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <Link
        to="/login"
        className="text-gray-700 hover:text-primary-700 text-sm font-semibold transition-all duration-300 px-4 py-2"
      >
        Login
      </Link>
      <Link
        to="/register"
        className="relative group px-6 py-2 rounded-lg text-sm font-semibold text-white overflow-hidden transition-all duration-300 hover:shadow-xl"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-500 transition-transform duration-300 group-hover:scale-105"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span className="relative flex items-center">Sign Up</span>
      </Link>
    </div>
  );
}
