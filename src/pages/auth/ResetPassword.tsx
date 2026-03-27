// src/pages/auth/ResetPassword.jsx
import { useState, useEffect } from "react";
import logoNavbar from "../../assets/logo_navbar.png";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../../lib/firebase";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { mapAuthError } from "../../contexts/auth/authUtils";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
  FiArrowRight,
  FiX,
} from "react-icons/fi";

// High-quality fashion image
const heroImage =
  "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536186/SaveClip.App_625844966_18115282672539351_3952790482147278936_n_sozfie.webp";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isVerifying, setIsVerifying] = useState(true);
  const [oobCode, setOobCode] = useState<string | null>(null);
  const [isRecovery, setIsRecovery] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    const checkResetCode = async () => {
      try {
        const queryParams = new URLSearchParams(window.location.search);
        const code = queryParams.get("oobCode");

        if (!code) {
          if (mounted) {
            setError("Invalid reset link. Please request a new one.");
            setIsRecovery(false);
            setTimeout(() => {
              if (mounted) navigate("/forgot-password");
            }, 3000);
          }
          return;
        }

        // Verify the code is valid
        await verifyPasswordResetCode(auth, code);
        if (mounted) {
          setOobCode(code);
          setIsRecovery(true);
        }
      } catch (err) {
        console.error("Error verifying reset code:", err);
        if (mounted) {
          setError(mapAuthError(err));
          setIsRecovery(false);
          setTimeout(() => {
            if (mounted) navigate("/forgot-password");
          }, 3000);
        }
      } finally {
        if (mounted) {
          setIsVerifying(false);
        }
      }
    };

    checkResetCode();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!oobCode) {
      setError("Invalid reset link. Please request a new one.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setError("");
    setIsRecovery(true);

    try {
      await confirmPasswordReset(auth, oobCode, password);
      setSuccess("Password updated successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (error) {
      console.error("Error updating password:", error);
      setError(mapAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm overflow-y-auto">
        <div className="bg-white rounded-lg md:rounded-2xl p-6 sm:p-8 shadow-2xl m-4 md:m-0">
          <div className="text-center">
            <div className="w-12 sm:w-16 h-12 sm:h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
            <p className="text-gray-600 font-medium text-sm sm:text-base">
              Verifying your reset link...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full mx-auto md:max-w-4xl my-4 md:my-0 min-h-screen md:min-h-[600px] bg-white rounded-lg md:rounded-2xl shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={() => navigate("/")}
          className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10 w-8 sm:w-10 h-8 sm:h-10 bg-black/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/30 transition-colors"
        >
          <FiX className="h-4 sm:h-5 w-4 sm:w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Side - Image */}
          <div className="hidden md:grid place-items-center relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 min-h-[600px]">
            <img
              src={heroImage}
              alt="Fashion"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/30"></div>

            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
              <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2">
                Reset Your Password
              </h2>
              <p className="text-gray-200 text-xs sm:text-sm leading-relaxed">
                Create a strong, unique password that you don't use elsewhere.
                Make it at least 6 characters with a mix of letters and numbers.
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
                  Reset Password
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Enter your new password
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
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="New password"
                      className={`w-full px-4 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-left ${
                        !isRecovery || success
                          ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                          : "border-primary-200 focus:border-primary-600 focus:ring-primary-600 hover:border-primary-300"
                      }`}
                      required
                      minLength={6}
                      disabled={!isRecovery || !!success}
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className={`w-full px-4 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-left ${
                        !isRecovery || success
                          ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                          : "border-primary-200 focus:border-primary-600 focus:ring-primary-600 hover:border-primary-300"
                      }`}
                      required
                      minLength={6}
                      disabled={!isRecovery || !!success}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !isRecovery || !!success}
                  className="w-full bg-primary-500 text-neutral-900 py-2.5 rounded-lg font-bold hover:bg-primary-400 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center space-x-2 text-sm shadow-lg shadow-primary-500/20"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Update Password</span>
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
              <div className="md:hidden mt-3 sm:mt-4 text-center">
                <p className="text-xs text-gray-500">
                  <Link
                    to="/login"
                    className="text-primary-700 hover:text-primary-800 font-medium hover:underline"
                  >
                    Sign in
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
