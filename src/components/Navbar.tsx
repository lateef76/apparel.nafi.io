// src/components/Navbar.jsx
import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import {
  FiShoppingCart,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiShoppingBag,
  FiHome,
  FiTag,
  FiClock,
  FiAlertCircle,
  FiSearch,
} from "react-icons/fi";
import { FaUserShield } from "react-icons/fa";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { profile, signOut, isAdmin } = useAuth();
  const { cartCount } = useCart();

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
      <nav className="bg-gradient-to-r from-white via-white to-indigo-50 shadow-md sticky top-0 z-50 border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo with icon */}
            <Link
              to={profile ? "/shop" : "/"}
              className="flex items-center space-x-3 group py-2"
              onClick={closeMenu}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                <div className="relative bg-white rounded-lg p-2 flex items-center justify-center">
                  <FiShoppingBag className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
              <div className="flex flex-col items-start">
                <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-indigo-600 to-amber-500 tracking-wide">
                  Nafi's
                </span>
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-widest">
                  Apparel
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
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

            {/* Mobile menu button - only show on non-authenticated routes */}
            {!profile && (
              <button
                onClick={toggleMenu}
                className="md:hidden p-2 rounded-md text-gray-600 hover:text-indigo-600 hover:bg-gray-50 focus:outline-none transition-colors"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? (
                  <FiX className="h-6 w-6" />
                ) : (
                  <FiMenu className="h-6 w-6" />
                )}
              </button>
            )}
          </div>

          {/* Mobile Navigation - only show for non-authenticated users */}
          {!profile && isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100 animate-slide-in">
              <div className="flex flex-col space-y-2">
                {/* Non-authenticated mobile nav items */}
                <Link
                  to="/"
                  className="text-gray-800 hover:text-indigo-600 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-amber-50 transition-all duration-300 font-semibold"
                  onClick={closeMenu}
                >
                  <FiHome className="h-5 w-5 text-indigo-600" />
                  <span>Home</span>
                </Link>

                <Link
                  to="/shop"
                  className="text-gray-800 hover:text-indigo-600 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-amber-50 transition-all duration-300 font-semibold"
                  onClick={closeMenu}
                >
                  <FiShoppingBag className="h-5 w-5 text-indigo-600" />
                  <span>Shop</span>
                </Link>

                <Link
                  to="/new-arrivals"
                  className="text-gray-800 hover:text-indigo-600 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-amber-50 transition-all duration-300 font-semibold"
                  onClick={closeMenu}
                >
                  <FiClock className="h-5 w-5 text-indigo-600" />
                  <span>New Arrivals</span>
                </Link>

                <Link
                  to="/sale"
                  className="text-gray-800 hover:text-indigo-600 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-amber-50 transition-all duration-300 font-semibold"
                  onClick={closeMenu}
                >
                  <FiTag className="h-5 w-5 text-indigo-600" />
                  <span>Sale</span>
                </Link>

                <Link
                  to="/cart"
                  className="text-gray-800 hover:text-indigo-600 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-amber-50 transition-all duration-300 font-semibold"
                  onClick={closeMenu}
                >
                  <FiShoppingCart className="h-5 w-5 text-indigo-600" />
                  <span>Cart</span>
                  {cartCount > 0 && (
                    <span className="ml-auto bg-gradient-to-r from-indigo-600 to-amber-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>

                <div className="flex flex-col space-y-3 pt-4 border-t-2 border-indigo-150 mt-4">
                  <Link
                    to="/login"
                    className="text-gray-800 hover:text-indigo-600 px-4 py-3 flex items-center space-x-3 rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-amber-50 transition-all duration-300 font-semibold text-center justify-center"
                    onClick={closeMenu}
                  >
                    <FiUser className="h-5 w-5 text-indigo-600" />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    className="relative group text-white px-4 py-3 rounded-lg text-center transition-all duration-300 flex items-center justify-center space-x-2 font-semibold overflow-hidden"
                    onClick={closeMenu}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-amber-500 transition-transform duration-300 group-hover:scale-105"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-700 to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="relative flex items-center space-x-2">
                      <FiUser className="h-5 w-5" />
                      <span>Sign Up</span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Logout Confirmation Modal - ENHANCED */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleCancelLogout}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in border border-indigo-100">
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
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 transition-transform duration-300 group-hover:scale-105"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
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
function NavLinks({ isAdmin, cartCount, isLoggedIn }) {
  const linkBase =
    "flex items-center space-x-1 transition-all duration-300 text-sm font-semibold relative group";
  const linkUnderline =
    "absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-indigo-600 to-amber-500 transition-all duration-300";
  const navClass = ({ isActive }) =>
    `${linkBase} ${
      isActive ? "text-indigo-700" : "text-gray-700 hover:text-indigo-600"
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

      <NavLink to="/shop" className={navClass}>
        <FiShoppingBag className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>Shop</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
      </NavLink>

      <NavLink to="/new-arrivals" className={navClass}>
        <FiClock className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>New</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
      </NavLink>

      <NavLink to="/sale" className={navClass}>
        <FiTag className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>Sale</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
      </NavLink>

      <NavLink to="/search" className={navClass}>
        <FiSearch className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>Search</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
      </NavLink>

      <NavLink to="/cart" className={navClass}>
        <FiShoppingCart className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span>Cart</span>
        <span className={`${linkUnderline} ${"group-hover:w-full w-0"}`}></span>
        {cartCount > 0 && (
          <span className="absolute -top-3 -right-3 bg-gradient-to-r from-indigo-600 to-amber-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce shadow-lg">
            {cartCount}
          </span>
        )}
      </NavLink>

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
function AuthButtons({ profile, onLogoutClick }) {
  if (profile) {
    return (
      <div className="flex items-center space-x-4 ml-8 pl-8 border-l border-indigo-200">
        <span className="text-sm text-gray-600 flex items-center space-x-2 bg-gradient-to-r from-indigo-50 to-amber-50 px-4 py-2 rounded-full border border-indigo-200 hover:border-indigo-400 transition-all duration-300">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
            {profile?.full_name?.charAt(0).toUpperCase() || "U"}
          </div>
          <span className="font-semibold text-gray-800">
            {profile?.full_name?.split(" ")[0] || "User"}
          </span>
        </span>
        <button
          onClick={onLogoutClick}
          className="relative group px-4 py-2 text-sm font-semibold text-white rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 transition-transform duration-300 group-hover:scale-110"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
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
        className="text-gray-700 hover:text-indigo-600 text-sm font-semibold transition-all duration-300 px-4 py-2"
      >
        Login
      </Link>
      <Link
        to="/register"
        className="relative group px-6 py-2 rounded-lg text-sm font-semibold text-white overflow-hidden transition-all duration-300 hover:shadow-xl"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-amber-500 transition-transform duration-300 group-hover:scale-105"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-700 to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <span className="relative flex items-center">Sign Up</span>
      </Link>
    </div>
  );
}
