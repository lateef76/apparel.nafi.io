// src/pages/Cart.jsx
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import {
  FiTrash2,
  FiPlus,
  FiMinus,
  FiShoppingBag,
  FiArrowLeft,
  FiCreditCard,
  FiTruck,
  FiShoppingCart,
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    cartCount,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center max-w-md mx-auto">
          <div className="bg-linear-to-br from-indigo-100 to-purple-100 rounded-full w-28 h-28 flex items-center justify-center mx-auto mb-6">
            <FiShoppingCart className="h-14 w-14 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-serif font-bold mb-3 text-gray-800">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FiShoppingBag className="mr-2" />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate("/shop")}
          className="flex items-center text-gray-600 hover:text-indigo-600 transition-colors"
        >
          <FiArrowLeft className="mr-2" />
          Continue Shopping
        </button>
        <h1 className="text-2xl font-serif font-bold text-gray-800 flex items-center">
          <FiShoppingCart className="mr-2 text-indigo-600" />
          Cart ({cartCount} {cartCount === 1 ? "item" : "items"})
        </h1>
        <div className="w-24" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4 flex gap-3 sm:gap-4 items-center"
            >
              {/* Product Image */}
              <Link
                to={`/product/${item.id}`}
                className="w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0"
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiShoppingBag className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </Link>

              {/* Product Details */}
              <div className="flex-1">
                <div className="flex justify-between">
                  <Link
                    to={`/product/${item.id}`}
                    className="font-medium text-gray-800 hover:text-indigo-600 text-sm sm:text-base"
                  >
                    {item.name}
                  </Link>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <FiTrash2 className="h-5 w-5" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  GH₵ {item.price.toFixed(2)} each
                </p>

                <div className="flex items-center justify-between mt-4">
                  {/* Quantity Controls */}
                  <div className="flex items-center border border-gray-200 rounded-lg text-sm">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-50 rounded-l-lg transition-colors"
                    >
                      <FiMinus className="h-4 w-4" />
                    </button>
                    <span className="px-3 py-1 text-gray-700 border-x border-gray-200 min-w-10 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-50 rounded-r-lg transition-colors"
                    >
                      <FiPlus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Item Total */}
                  <span className="font-medium text-indigo-600 text-sm">
                    GH₵ {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {/* Clear Cart Button */}
          {cartItems.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={clearCart}
                className="text-sm text-gray-500 hover:text-red-500 transition-colors flex items-center"
              >
                <FiTrash2 className="mr-1 h-4 w-4" />
                Clear Cart
              </button>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-20">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium">GH₵ {cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span className="flex items-center">
                  <FiTruck className="mr-1 h-4 w-4" />
                  Shipping
                </span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="text-indigo-600">
                    GH₵ {cartTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (!user) {
                  navigate("/login");
                } else {
                  navigate("/checkout");
                }
              }}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center mb-4"
            >
              <FiCreditCard className="mr-2" />
              {user ? "Proceed to Checkout" : "Login to Checkout"}
            </button>

            {/* Trust Badges */}
            <div className="flex justify-center space-x-4 text-xs text-gray-500">
              <span className="flex items-center">
                <FiShield className="mr-1" />
                Secure
              </span>
              <span className="flex items-center">
                <FiRefreshCw className="mr-1" />
                30-day returns
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
