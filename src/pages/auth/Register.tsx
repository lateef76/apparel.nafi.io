// src/pages/auth/Register.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { mapAuthError } from "../../contexts/auth/authUtils";
import { FcGoogle } from "react-icons/fc";
import {
  FiUser,
  FiMail,
  FiLock,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiArrowRight,
  FiX,
} from "react-icons/fi";

// High-quality fashion image
const heroImage =
  "https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSignupSuccess, setIsSignupSuccess] = useState(false);

  const { signUp, signInWithGoogle, profile, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect based on user role when profile is ready (for Google sign-in)
  useEffect(() => {
    if (!authLoading && profile && user && !isSignupSuccess) {
      // If they logged in via Google during signup, redirect based on role
      if (profile.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/shop", { replace: true });
      }
    }
  }, [profile, user, authLoading, navigate, isSignupSuccess]);

  // Redirect after successful signup
  useEffect(() => {
    if (isSignupSuccess && profile) {
      // After signup, user is regular user, redirect to shop
      setTimeout(() => {
        navigate("/shop", { replace: true });
      }, 1500);
    }
  }, [isSignupSuccess, profile, navigate]);

  const validateField = (name, value) => {
    switch (name) {
      case "fullName":
        if (!value) return "Full name is required";
        if (value.length < 2) return "Name must be at least 2 characters";
        return "";
      case "email":
        if (!value) return "Email is required";
        if (!/\S+@\S+\.\S+/.test(value)) return "Please enter a valid email";
        return "";
      case "password":
        if (!value) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        if (!/[A-Z]/.test(value))
          return "Must contain at least one uppercase letter";
        if (!/[0-9]/.test(value)) return "Must contain at least one number";
        return "";
      case "confirmPassword":
        if (!value) return "Please confirm your password";
        if (value !== formData.password) return "Passwords do not match";
        return "";
      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");
    setSuccess("");

    const newErrors = {
      fullName: validateField("fullName", formData.fullName),
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
      confirmPassword: validateField(
        "confirmPassword",
        formData.confirmPassword,
      ),
    };
    setErrors(newErrors);
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.values(newErrors).some((error) => error)) return;

    setLoading(true);
    const { error } = await signUp(
      formData.email,
      formData.password,
      formData.fullName,
    );

    if (error) {
      setApiError(mapAuthError(error));
      setLoading(false);
    } else {
      setSuccess("Account created successfully! Redirecting to shop...");
      setLoading(false);
      setIsSignupSuccess(true);
    }
  }

  async function handleGoogleSignIn() {
    setApiError("");
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setApiError(mapAuthError(error));
      setGoogleLoading(false);
    }
    // On success, AuthProvider will handle redirect, but reset loading anyway
    // in case redirect doesn't happen immediately
    setTimeout(() => {
      setGoogleLoading(false);
    }, 2000);
  }

  const handleClose = () => {
    navigate("/");
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return { strength: 0, text: "", color: "" };

    let strength = 0;
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const strengths = [
      { text: "Weak", color: "text-red-600" },
      { text: "Fair", color: "text-yellow-600" },
      { text: "Good", color: "text-blue-600" },
      { text: "Strong", color: "text-green-600" },
    ];

    return {
      strength,
      text: strengths[strength - 1]?.text || "",
      color: strengths[strength - 1]?.color || "",
    };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm overflow-y-auto">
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
          <div className="hidden md:grid place-items-center relative bg-gradient-to-br from-purple-900 to-indigo-900 min-h-[600px]">
            <img
              src={heroImage}
              alt="Fashion"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"></div>

            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
              <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2">
                Join the Family
              </h2>
              <p className="text-gray-200 text-xs sm:text-sm leading-relaxed">
                Create an account to unlock exclusive offers, personalized
                recommendations, and a seamless shopping experience.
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
          <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 to-white max-h-[90vh] md:max-h-[600px] overflow-y-auto">
            <div className="w-full max-w-sm">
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
                  Create Account
                </h2>
                <p className="text-sm text-gray-500">
                  Join us to start shopping
                </p>
              </div>

              {apiError && (
                <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 text-red-600 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-center space-x-2">
                  <FiAlertCircle className="h-4 sm:h-5 w-4 sm:w-5 shrink-0" />
                  <span className="text-xs sm:text-sm">{apiError}</span>
                </div>
              )}

              {success && (
                <div className="mb-3 sm:mb-4 bg-green-50 border border-green-200 text-green-600 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-center space-x-2">
                  <FiCheckCircle className="h-4 sm:h-5 w-4 sm:w-5 shrink-0" />
                  <span className="text-xs sm:text-sm">{success}</span>
                </div>
              )}

              {/* Google Sign Up */}
              <button
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full bg-white border border-gray-200 text-gray-700 py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl font-medium hover:bg-gray-50 hover:border-indigo-300 transition-all duration-300 flex items-center justify-center space-x-2 sm:space-x-3 mb-3 sm:mb-4 group text-xs sm:text-sm"
              >
                {googleLoading ? (
                  <>
                    <div className="w-4 sm:w-5 h-4 sm:h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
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
                  or sign up with email
                </span>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-3">
                <div>
                  <div className="relative">
                    <FiUser className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Full name"
                      className={`w-full px-4 sm:pl-11 sm:pr-4 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-center sm:text-left ${
                        touched.fullName && errors.fullName
                          ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                          : "border-indigo-200 focus:border-indigo-600 focus:ring-indigo-600 hover:border-indigo-300"
                      }`}
                    />
                  </div>
                  {touched.fullName && errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <FiMail className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Email address"
                      className={`w-full px-4 sm:pl-11 sm:pr-4 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-center sm:text-left ${
                        touched.email && errors.email
                          ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                          : "border-indigo-200 focus:border-indigo-600 focus:ring-indigo-600 hover:border-indigo-300"
                      }`}
                    />
                  </div>
                  {touched.email && errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <FiLock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Password"
                      className={`w-full px-4 sm:pl-11 sm:pr-12 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-center sm:text-left ${
                        touched.password && errors.password
                          ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                          : "border-indigo-200 focus:border-indigo-600 focus:ring-indigo-600 hover:border-indigo-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-600 hover:text-indigo-700"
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
                  {formData.password && (
                    <p className={`mt-1 text-xs ${passwordStrength.color}`}>
                      Password strength: {passwordStrength.text}
                    </p>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <FiLock className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Confirm password"
                      className={`w-full px-4 sm:pl-11 sm:pr-12 py-3 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm sm:text-base text-center sm:text-left ${
                        touched.confirmPassword && errors.confirmPassword
                          ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                          : "border-indigo-200 focus:border-indigo-600 focus:ring-indigo-600 hover:border-indigo-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-600 hover:text-indigo-700"
                    >
                      {showConfirmPassword ? (
                        <FiEyeOff className="h-5 w-5" />
                      ) : (
                        <FiEye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-2 sm:py-2.5 px-4 rounded-lg font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all transform hover:scale-[1.02] disabled:opacity-50 flex items-center justify-center space-x-2 text-xs sm:text-sm mt-3 sm:mt-4"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign Up</span>
                      <FiArrowRight className="group-hover:translate-x-1 transition-transform h-3 sm:h-4 w-3 sm:w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Sign In Link */}
              <div className="mt-3 sm:mt-4 text-center">
                <p className="text-xs sm:text-sm text-gray-500">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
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
