// src/pages/auth/ForgotPassword.jsx
import { useState } from "react";
import logoNavbar from "../../assets/logo_navbar.png";
import { Link, useNavigate } from "react-router-dom";
import { sendPasswordResetEmail, fetchSignInMethodsForEmail } from "firebase/auth";
import { mapAuthError } from "../../contexts/auth/authUtils";
import { auth } from "../../lib/firebase";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
  FiArrowRight,
  FiX,
} from "react-icons/fi";

// High-quality fashion image
const heroImage =
  "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536188/SaveClip.App_481015168_18147451525367573_2038958656313325957_n_kchgck.webp";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);

      if (!methods || methods.length === 0) {
        setSuccess("If an account exists for this email, a reset link was sent.");
        setEmail("");
        return;
      }

      if (!methods.includes("password")) {
        setError(
          "This email is linked to a social sign-in. Please use that provider to sign in.",
        );
        return;
      }

      await sendPasswordResetEmail(auth, email, {
        url: `${window.location.origin}/reset-password`,
        handleCodeInApp: true,
      });

      setSuccess("If an account exists for this email, a reset link was sent.");
      setEmail("");
    } catch (error) {
      console.error("Error:", error);
      if ((error as any)?.code === "auth/user-not-found") {
        setSuccess(
          "If an account exists for this email, a reset link was sent.",
        );
        setEmail("");
      } else {
        setError(mapAuthError(error));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    navigate("/");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full mx-auto md:max-w-4xl my-4 md:my-0 min-h-screen md:min-h-[550px] bg-white rounded-lg md:rounded-2xl shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10 w-8 sm:w-10 h-8 sm:h-10 bg-black/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/30 transition-colors"
        >
          <FiX className="h-4 sm:h-5 w-4 sm:w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Side - Image */}
          <div className="hidden md:grid place-items-center relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 min-h-[600px]">
            <img
              src={heroImage}
              alt="Fashion"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/30"></div>

            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
              <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2">
                Reset Password
              </h2>
              <p className="text-gray-200 text-xs sm:text-sm leading-relaxed">
                Don't worry! It happens to the best of us. Enter your email and
                we'll send you a link to reset your password.
              </p>

              {/* Decorative Elements */}
              <div className="flex space-x-2 mt-6">
                <div className="w-12 h-1 bg-white/30 rounded-full"></div>
                <div className="w-12 h-1 bg-white/60 rounded-full"></div>
                <div className="w-12 h-1 bg-white rounded-full"></div>
              </div>
            </div>

            {/* Brand Logo */}
            <div className="absolute top-0 left-6 md:left-8 flex items-center space-x-2">
              <img
                src={logoNavbar}
                alt="Sardius Couture Logo"
                className="h-[200px] w-auto object-contain brightness-0 invert"
              />
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 to-white max-h-[90vh] md:max-h-[600px] overflow-y-auto">
            <div className="w-full max-w-sm">
              {/* Back to Login Link (Mobile) */}
              <div className="md:hidden mb-4">
                <Link
                  to="/login"
                  className="inline-flex items-center text-xs sm:text-sm text-primary-700 hover:text-primary-800"
                >
                  <FiArrowLeft className="mr-1 h-3 sm:h-4 w-3 sm:w-4" />
                  Back to login
                </Link>
              </div>

              {/* Mobile Logo */}
              <div className="md:hidden text-center mb-6 sm:mb-8 flex flex-col items-center">
                <img
                  src={logoNavbar}
                  alt="Sardius Couture Logo"
                  className="h-[150px] w-auto object-contain drop-shadow-sm"
                />
              </div>

              {/* Desktop Header */}
              <div className="hidden md:block text-left mb-6">
                <h2 className="text-lg md:text-2xl font-serif font-bold text-gray-900 mb-1">
                  Forgot Password?
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Enter your email to reset it
                </p>
              </div>

              {error && (
                <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 text-red-600 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-center space-x-2">
                  <FiAlertCircle className="h-4 sm:h-5 w-4 sm:w-5 shrink-0" />
                  <span className="text-xs sm:text-sm">{error}</span>
                </div>
              )}

              {success && (
                <div className="mb-3 sm:mb-4 bg-green-50 border border-green-200 text-primary-600 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-center space-x-2">
                  <FiCheckCircle className="h-4 sm:h-5 w-4 sm:w-5 shrink-0" />
                  <span className="text-xs sm:text-sm">{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full px-4 py-3 sm:py-3 border-2 border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 hover:border-primary-300 transition-all text-sm sm:text-base text-left"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-500 text-neutral-900 py-2.5 rounded-lg font-bold hover:bg-primary-400 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center space-x-2 text-sm shadow-lg shadow-primary-500/20"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Send Reset Link</span>
                      <FiArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Back to Login Link (Desktop) */}
              <div className="hidden md:block mt-4 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center text-xs text-primary-700 hover:text-primary-800 font-medium"
                >
                  <FiArrowLeft className="mr-1 h-3 w-3" />
                  Back to login
                </Link>
              </div>

              {/* Mobile Links */}
              <div className="md:hidden mt-3 sm:mt-4 text-center space-y-2">
                <p className="text-xs text-gray-500">
                  <Link
                    to="/login"
                    className="text-primary-700 hover:text-primary-800 font-medium hover:underline"
                  >
                    Sign in
                  </Link>
                  {" • "}
                  <Link
                    to="/register"
                    className="text-primary-700 hover:text-primary-800 font-medium hover:underline"
                  >
                    Sign up
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
