// src/pages/auth/ForgotPassword.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sendPasswordResetEmail, fetchSignInMethodsForEmail } from "firebase/auth";
import { mapAuthError } from "../../contexts/auth/authUtils";
import { auth } from "../../lib/firebase";
import {
  FiMail,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
  FiX,
} from "react-icons/fi";

// High-quality fashion image
const heroImage =
  "https://images.pexels.com/photos/1021299/pexels-photo-1021299.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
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
      if (error?.code === "auth/user-not-found") {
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

        <div className="flex flex-col md:flex-row md:h-full min-h-screen md:min-h-[550px]">
          {/* Left Side - Image */}
          <div className="hidden md:block md:w-1/2 relative bg-linear-to-br from-purple-900 to-indigo-900">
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
            <div className="absolute top-6 md:top-8 left-6 md:left-8 flex items-center space-x-2">
              <div className="w-8 md:w-10 h-8 md:h-10 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <span className="text-lg md:text-xl font-serif font-bold text-white">
                  N
                </span>
              </div>
              <span className="text-base md:text-xl font-serif font-bold text-white">
                Nafi's Apparel
              </span>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-linear-to-br from-gray-50 to-white min-h-screen md:min-h-auto">
            <div className="w-full max-w-sm">
              {/* Back to Login Link (Mobile) */}
              <div className="md:hidden mb-4">
                <Link
                  to="/login"
                  className="inline-flex items-center text-xs sm:text-sm text-indigo-600 hover:text-indigo-700"
                >
                  <FiArrowLeft className="mr-1 h-3 sm:h-4 w-3 sm:w-4" />
                  Back to login
                </Link>
              </div>

              {/* Mobile Logo */}
              <div className="md:hidden text-center mb-6 sm:mb-8">
                <div className="inline-flex items-center justify-center w-14 sm:w-16 h-14 sm:h-16 bg-indigo-600 rounded-2xl mb-3 sm:mb-4">
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-white">
                    N
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-serif font-bold text-gray-900">
                  Nafi's Apparel
                </h1>
              </div>

              {/* Desktop Header */}
              <div className="hidden md:block text-center mb-6">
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
                <div className="mb-3 sm:mb-4 bg-green-50 border border-green-200 text-green-600 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-center space-x-2">
                  <FiCheckCircle className="h-4 sm:h-5 w-4 sm:w-5 shrink-0" />
                  <span className="text-xs sm:text-sm">{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full pl-10 pr-3 py-2 sm:py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-linear-to-r from-indigo-600 to-indigo-700 text-white py-2 sm:py-2.5 px-4 rounded-lg font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all transform hover:scale-[1.02] disabled:opacity-50 flex items-center justify-center space-x-2 text-xs sm:text-sm"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>
              </form>

              {/* Back to Login Link (Desktop) */}
              <div className="hidden md:block mt-4 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center text-xs text-indigo-600 hover:text-indigo-700 font-medium"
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
                    className="text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
                  >
                    Sign in
                  </Link>
                  {" • "}
                  <Link
                    to="/register"
                    className="text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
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
