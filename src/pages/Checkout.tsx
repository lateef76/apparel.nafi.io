// src/pages/Checkout.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { collection, doc, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  FiTruck,
  FiUser,
  FiMapPin,
  FiHome,
  FiPhone,
  FiMail,
  FiCreditCard,
  FiArrowLeft,
  FiCheckCircle,
  FiAlertCircle,
  FiShield,
  FiLock,
} from "react-icons/fi";

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shippingCost, setShippingCost] = useState(0);
  const [formData, setFormData] = useState({
    fullName: profile?.full_name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    region: "",
    digitalAddress: "",
    notes: "",
  });

  // Calculate shipping based on location
  const calculateShipping = (city, region) => {
    if (!city || !region) return 0;

    // Free shipping for Greater Accra, Ashanti, and Central regions
    const freeShippingRegions = [
      "Greater Accra",
      "Ashanti",
      "Central",
      "Western",
    ];
    const isFreeShipping = freeShippingRegions.some((r) =>
      region.toLowerCase().includes(r.toLowerCase()),
    );

    return isFreeShipping ? 0 : 50; // Free for major regions, GH₵50 for others
  };

  const isValidEmail = (value) => /^\S+@\S+\.\S+$/.test(value);
  const isValidPhone = (value) => /^\+?[0-9\s()-]{7,}$/.test(value);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="h-16 w-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <button
            onClick={() => navigate("/shop")}
            className="btn-primary mt-4"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  function handleChange(e) {
    const newFormData = {
      ...formData,
      [e.target.name]: e.target.value,
    };
    setFormData(newFormData);

    // Recalculate shipping when city or region changes
    if (e.target.name === "city" || e.target.name === "region") {
      const newShipping = calculateShipping(
        e.target.name === "city" ? e.target.value : formData.city,
        e.target.name === "region" ? e.target.value : formData.region,
      );
      setShippingCost(newShipping);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate form
    const requiredFields = ["fullName", "email", "address", "city", "region"];
    for (const field of requiredFields) {
      if (!formData[field]) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }
    }

    if (!isValidEmail(formData.email)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      setError("Please enter a valid phone number");
      setLoading(false);
      return;
    }

    try {
      // Generate order number
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      const batch = writeBatch(db);
      const orderRef = doc(collection(db, "orders"));

      batch.set(orderRef, {
        user_id: user?.uid || "guest",
        guest_email: !user ? formData.email : null,
        order_number: orderNumber,
        total_amount: cartTotal + shippingCost,
        subtotal: cartTotal,
        shipping_cost: shippingCost,
        shipping_address: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          region: formData.region,
          digitalAddress: formData.digitalAddress,
          country: "Ghana",
        },
        notes: formData.notes,
        status: "pending",
        created_at: new Date().toISOString(),
      });

      cartItems.forEach((item) => {
        const orderItemRef = doc(collection(db, "order_items"));
        batch.set(orderItemRef, {
          order_id: orderRef.id,
          user_id: user?.uid || "guest",
          guest_email: !user ? formData.email : null,
          product_id: item.id,
          product_name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
          created_at: new Date().toISOString(),
        });

        if (item.stock !== undefined) {
          const productRef = doc(db, "products", item.id);
          batch.update(productRef, {
            stock: (item.stock || 0) - item.quantity,
          });
        }
      });

      await batch.commit();

      // Clear cart
      clearCart();

      // Redirect to confirmation
      navigate(`/order-confirmation/${orderNumber}`);
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <button
        onClick={() => navigate("/cart")}
        className="flex items-center space-x-2 text-neutral-600 hover:text-primary-600 mb-6"
      >
        <FiArrowLeft />
        <span>Back to Cart</span>
      </button>

      <h1 className="text-2xl sm:text-3xl font-serif font-bold mb-6 sm:mb-8">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {error && (
              <div className="bg-error-light border border-error text-error px-4 py-3 rounded-lg flex items-center space-x-2">
                <FiAlertCircle className="h-5 w-5" />
                <span>{error}</span>
              </div>
            )}

            {/* Guest Checkout Info */}
            {!user && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
                <FiUser className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900 mb-1">
                    Checking out as guest
                  </p>
                  <p className="text-xs text-blue-700">
                    You can track your order using the confirmation email. Want
                    to save your info?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="underline font-medium hover:text-blue-900"
                    >
                      Sign in
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* Contact Information */}
            <div className="card-classic p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center space-x-2">
                <FiUser className="text-primary-600" />
                <span>Contact Information</span>
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="w-full pl-16 sm:pl-14 pr-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                      placeholder="Your full name"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-16 sm:pl-14 pr-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Phone
                    </label>
                    <div className="relative">
                      <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-16 sm:pl-14 pr-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                        placeholder="Your phone number"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="card-classic p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center space-x-2">
                <FiTruck className="text-primary-600" />
                <span>Shipping Address</span>
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Street Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiHome className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full pl-16 sm:pl-14 pr-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                      placeholder="Street address"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      City <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="w-full pl-16 sm:pl-14 pr-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                        placeholder="City"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Region <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="region"
                      value={formData.region}
                      onChange={handleChange}
                      className="select-kit"
                      required
                    >
                      <option value="">Select Region</option>
                      <option>Greater Accra</option>
                      <option>Ashanti</option>
                      <option>Central</option>
                      <option>Western</option>
                      <option>Eastern</option>
                      <option>Volta</option>
                      <option>Northern</option>
                      <option>Upper East</option>
                      <option>Upper West</option>
                      <option>Brong-Ahafo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Ghana Post GPS / Digital Address (Optional)
                  </label>
                  <input
                    type="text"
                    name="digitalAddress"
                    value={formData.digitalAddress}
                    onChange={handleChange}
                    className="w-full px-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                    placeholder="e.g., GA-123-4567"
                  />
                </div>
              </div>
            </div>

            {/* Order Notes */}
            <div className="card-classic p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
                Order Notes (Optional)
              </h2>
              <textarea
                name="notes"
                rows="3"
                value={formData.notes}
                onChange={handleChange}
                className="w-full px-4 py-2 sm:py-3 text-sm sm:text-base text-center sm:text-left border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                placeholder="Any special instructions for your order?"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 sm:py-4 text-base sm:text-lg"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <FiCreditCard className="h-5 w-5" />
                  <span>
                    Place Order (GH₵{(cartTotal + shippingCost).toFixed(2)})
                  </span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card-classic p-4 sm:p-6 sticky top-20">
            <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-neutral-600">
                    {item.name} x {item.quantity}
                  </span>
                  <span className="font-medium">
                    GH₵{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-medium">GH₵{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Shipping</span>
                {shippingCost === 0 ? (
                  <span className="text-success font-medium">Free</span>
                ) : (
                  <span className="font-medium">
                    GH₵{shippingCost.toFixed(2)}
                  </span>
                )}
              </div>
              {shippingCost > 0 && (
                <p className="text-xs text-neutral-500 italic">
                  * Calculated based on delivery region
                </p>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span className="text-primary-700">
                  GH₵{(cartTotal + shippingCost).toFixed(2)}
                </span>
              </div>
            </div>

            {shippingCost === 0 ? (
              <div className="mt-4 text-xs text-neutral-500 flex items-center justify-center space-x-2">
                <FiCheckCircle className="text-success" />
                <span>Free shipping to your location</span>
              </div>
            ) : (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded p-2 text-xs text-center text-blue-700">
                <FiTruck className="inline h-3 w-3 mr-1" />
                Shipping cost calculated for your area
              </div>
            )}

            {/* Trust Signals */}
            <div className="mt-6 pt-6 border-t space-y-4">
              {/* Security Badge */}
              <div className="flex items-center justify-center space-x-2 text-sm text-green-600">
                <FiShield className="h-5 w-5" />
                <span className="font-medium">Secure Checkout</span>
              </div>

              {/* SSL Badge */}
              <div className="flex items-center justify-center space-x-2 text-xs text-neutral-600">
                <FiLock className="h-4 w-4" />
                <span>SSL Encrypted</span>
              </div>

              {/* Payment Icons */}
              <div className="text-center">
                <p className="text-xs text-neutral-500 mb-2">We accept:</p>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <div className="px-3 py-2 bg-neutral-100 rounded text-xs font-semibold text-neutral-700">
                    VISA
                  </div>
                  <div className="px-3 py-2 bg-neutral-100 rounded text-xs font-semibold text-neutral-700">
                    MASTERCARD
                  </div>
                  <div className="px-3 py-2 bg-neutral-100 rounded text-xs font-semibold text-neutral-700">
                    MOMO
                  </div>
                </div>
              </div>

              {/* Return Policy Link */}
              <div className="text-center pt-2">
                <a
                  href="/return-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary-600 hover:text-primary-700 underline"
                >
                  30-Day Return Policy
                </a>
              </div>

              {/* Money Back Guarantee */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                <p className="text-xs font-medium text-green-700">
                  🛡️ 100% Money Back Guarantee
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Shop with confidence
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
