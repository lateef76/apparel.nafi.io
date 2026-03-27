// src/pages/auth/Login.jsx
import { useState, useEffect } from "react";
import logoNavbar from "../../assets/logo_navbar.png";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { mapAuthError } from "../../contexts/auth/authUtils";
import { FcGoogle } from "react-icons/fc";
import {
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiX,
} from "react-icons/fi";

// High-quality fashion images from Pexels (guaranteed to work)
const heroImage =
  "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536911/photo_2026-03-26_14-52-01_pjkoqc.jpg";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const { signIn, signInWithGoogle, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect based on user role after successful login
  useEffect(() => {
    if (!authLoading && profile) {
      if (profile.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/shop", { replace: true });
      }
    }
  }, [profile, authLoading, navigate]);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case "email":
        if (!value) return "Email is required";
        if (!/\S+@\S+\.\S+/.test(value)) return "Please enter a valid email";
        return "";
      case "password":
        if (!value) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        return "";
      default:
        return "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError("");

    const newErrors = {
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
    };
    setErrors(newErrors);
    setTouched({ email: true, password: true });

    if (newErrors.email || newErrors.password) return;

    setLoading(true);
    const { error } = await signIn(formData.email, formData.password);

    if (error) {
      setApiError(mapAuthError(error));
      setLoading(false);
      return;
    }

    setLoading(false);
  }

  async function handleGoogleSignIn() {
    setApiError("");
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setApiError(mapAuthError(error));
      setGoogleLoading(false);
      return;
    }
    // Success - App.tsx will handle redirect based on role
    setGoogleLoading(false);
  }

  const handleClose = () => {
    navigate("/");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm p-4 flex items-start md:items-center justify-center overflow-y-auto md:overflow-hidden">
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-white rounded-lg md:rounded-2xl shadow-2xl overflow-hidden">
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"></div>

            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
              <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2">
                Welcome Back
              </h2>
              <p className="text-gray-200 text-xs sm:text-sm leading-relaxed">
                Sign in to continue your fashion journey with Sardius Couture.
                Discover exclusive collections and personalized style
                recommendations.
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
                  Welcome Back
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Sign in to your account
                </p>
              </div>

              {apiError && (
                <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 text-red-600 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-center space-x-2">
                  <FiAlertCircle className="h-4 sm:h-5 w-4 sm:w-5 shrink-0" />
                  <span className="text-xs sm:text-sm">{apiError}</span>
                </div>
              )}

              {/* Google Sign In */}
              <button
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full bg-white border border-gray-200 text-gray-700 py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl font-medium hover:bg-gray-50 hover:border-primary-300 transition-all duration-300 flex items-center justify-center space-x-2 sm:space-x-3 mb-3 sm:mb-4 group text-xs sm:text-sm"
              >
                {googleLoading ? (
                  <>
                    <div className="w-4 sm:w-5 h-4 sm:h-5 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <FcGoogle className="h-4 sm:h-5 w-4 sm:w-5 group-hover:scale-110 transition-transform" />
                    <span>Google</span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="relative text-center mb-3 sm:mb-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <span className="relative bg-white px-3 sm:px-4 text-xs text-gray-500">
                  or continue with email
                </span>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-3">
                <div>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Email address"
                      className={`w-full px-4 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-left ${
                        touched.email && errors.email
                          ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                          : "border-primary-200 focus:border-primary-600 focus:ring-primary-600 hover:border-primary-300"
                      }`}
                    />
                  </div>
                  {touched.email && errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Password"
                      className={`w-full px-4 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-left ${
                        touched.password && errors.password
                          ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                          : "border-primary-200 focus:border-primary-600 focus:ring-primary-600 hover:border-primary-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-700 hover:text-primary-800"
                    >
                      {showPassword ? (
                        <FiEyeOff className="h-5 w-5" />
                      ) : (
                        <FiEye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {touched.password && errors.password && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Forgot Password */}
                <div className="flex items-center justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-xs text-primary-700 hover:text-primary-800 font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-500 text-neutral-900 py-2.5 rounded-lg font-bold hover:bg-primary-400 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center space-x-2 text-sm shadow-lg shadow-primary-500/20"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <FiArrowRight className="group-hover:translate-x-1 transition-transform h-3 sm:h-4 w-3 sm:w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Sign Up Link */}
              <div className="mt-3 sm:mt-4 text-center">
                <p className="text-xs sm:text-sm text-gray-500">
                  Don't have an account?{" "}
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
