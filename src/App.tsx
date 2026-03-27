// src/App.jsx
import { lazy, Suspense } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import Navbar from "./components/Navbar";
import MobileBottomNav from "./components/MobileBottomNav";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Only import icons used in App.tsx
import { FiShoppingBag } from "react-icons/fi";

// Lazy load pages for better performance
const Home = lazy(() => import("./pages/Home"));
const Shop = lazy(() => import("./pages/Shop"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const ReturnPolicy = lazy(() => import("./pages/ReturnPolicy"));
const ShippingPolicy = lazy(() => import("./pages/ShippingPolicy"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Terms = lazy(() => import("./pages/Terms"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Accessibility = lazy(() => import("./pages/Accessibility"));
const Bestsellers = lazy(() => import("./pages/Bestsellers"));
const Contact = lazy(() => import("./pages/Contact"));
const About = lazy(() => import("./pages/About"));
const Search = lazy(() => import("./pages/Search"));

// Auth Pages
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));

// Protected Pages
const Checkout = lazy(() => import("./pages/Checkout"));
const Orders = lazy(() => import("./pages/Orders"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const Account = lazy(() => import("./pages/Account"));
const Wishlist = lazy(() => import("./pages/Wishlist"));

// Layouts
const UserLayout = lazy(() => import("./layouts/UserLayout"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));

// Admin Pages
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminProducts = lazy(() => import("./pages/admin/Products"));
const CreateProduct = lazy(() => import("./pages/admin/CreateProduct"));
const EditProduct = lazy(() => import("./pages/admin/EditProduct"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const NewsletterAdmin = lazy(() => import("./pages/admin/Newsletter"));
const PreviewShop = lazy(() => import("./pages/admin/PreviewShop"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));
const AdminLowStock = lazy(() => import("./pages/admin/LowStock"));

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-primary-50/[0.08]">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
      <p className="text-gray-600">Loading...</p>
    </div>
  </div>
);

function App() {
  const location = useLocation();
  const { user, profile, loading } = useAuth();

  // Determine which layout to show
  const isAuthRoute =
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/register") ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  const isAdminRoute = location.pathname.startsWith("/admin");

  // Show loading state while auth is initializing, UNLESS we're on a public auth route
  if (loading && !isAuthRoute) {
    return <PageLoader />;
  }

  // Layout for public/unauthenticated pages (show for any non-authenticated user accessing public routes)
  if (!user) {
    return (
      <div className="flex flex-col min-h-screen bg-primary-50/[0.08] text-gray-900">
        {!isAuthRoute && <Navbar />}
        <main className="grow">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/return-policy" element={<ReturnPolicy />} />
              <Route path="/returns" element={<ReturnPolicy />} />
              <Route path="/shipping" element={<ShippingPolicy />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/accessibility" element={<Accessibility />} />
              <Route
                path="/collections/bestsellers"
                element={<Bestsellers />}
              />
              <Route path="/about" element={<About />} />

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* 404 */}
              <Route
                path="*"
                element={
                  <div className="min-h-screen flex items-center justify-center px-4">
                    <div className="text-center max-w-md">
                      <h1 className="text-8xl font-serif font-bold text-primary-600 mb-4">
                        404
                      </h1>
                      <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                        Page Not Found
                      </h2>
                      <p className="text-gray-500 mb-8">
                        The page you're looking for doesn't exist.
                      </p>
                      <a
                        href="/"
                        className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 inline-flex items-center"
                      >
                        <FiShoppingBag className="mr-2" />
                        Back to Home
                      </a>
                    </div>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>
        {location.pathname === "/" && <Footer />}
      </div>
    );
  }

  // Admin layout - redirect non-admin routes to dashboard
  if (profile?.role === "admin") {
    if (!isAdminRoute) {
      return <Navigate to="/admin" replace />;
    }
    return (
      <div className="bg-primary-50/[0.08]">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/create" element={<CreateProduct />} />
              <Route path="products/edit/:id" element={<EditProduct />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="newsletter" element={<NewsletterAdmin />} />
              <Route path="preview" element={<PreviewShop />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="low-stock" element={<AdminLowStock />} />
            </Route>
          </Routes>
        </Suspense>
      </div>
    );
  }

  // Regular user layout
  if (user) {
    return (
      <div className="bg-primary-50/[0.08]">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Redirect auth routes to shop for authenticated users */}
            <Route path="/login" element={<Navigate to="/shop" replace />} />
            <Route path="/register" element={<Navigate to="/shop" replace />} />
            <Route path="/forgot-password" element={<Navigate to="/shop" replace />} />
            <Route path="/reset-password" element={<Navigate to="/shop" replace />} />

            {/* Redirect home to shop for authenticated users */}
            <Route path="/" element={<Navigate to="/shop" replace />} />

            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <UserLayout />
                </ProtectedRoute>
              }
            >
              <Route path="shop" element={<Shop />} />
              <Route path="product/:id" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="return-policy" element={<ReturnPolicy />} />
              <Route path="returns" element={<ReturnPolicy />} />
              <Route path="shipping" element={<ShippingPolicy />} />
              <Route path="privacy" element={<PrivacyPolicy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="faq" element={<FAQ />} />
              <Route path="accessibility" element={<Accessibility />} />
              <Route path="collections/bestsellers" element={<Bestsellers />} />
              <Route path="contact" element={<Contact />} />
              <Route path="search" element={<Search />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="orders" element={<Orders />} />
              <Route
                path="order/:orderNumber"
                element={<OrderConfirmation />}
              />
              <Route path="account" element={<Account />} />
            </Route>

            {/* 404 */}
            <Route
              path="*"
              element={
                <div className="min-h-screen flex items-center justify-center px-4">
                  <div className="text-center max-w-md">
                    <h1 className="text-8xl font-serif font-bold text-primary-600 mb-4">
                      404
                    </h1>
                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                      Page Not Found
                    </h2>
                    <a
                      href="/shop"
                      className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 inline-flex items-center"
                    >
                      <FiShoppingBag className="mr-2" />
                      Back to Shop
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </Suspense>
        <MobileBottomNav />
      </div>
    );
  }
  // Fallback - should not reach here
  console.warn(
    "App: No layout matched. User:",
    (user as any)?.uid || "none",
    "Profile:",
    (profile as any)?.role || "none",
    "Loading:",
    loading,
    "IsAuthRoute:",
    isAuthRoute,
  );

  return (
    <div className="flex flex-col min-h-screen bg-primary-50/[0.08] text-gray-900">
      <Navbar />
      <main className="grow flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Preparing your experience...</p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      </main>
    </div>
  );
}

export default App;
