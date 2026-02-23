// src/components/ProductCard.jsx
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { FiShoppingCart, FiPlus, FiMinus } from "react-icons/fi";

export default function ProductCard({ product }) {
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showQuantity, setShowQuantity] = useState(false);

  if (!product || !product.id) return null;

  const cartItem = cartItems.find((i) => i.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const isNew = () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return product.created_at && new Date(product.created_at) > sevenDaysAgo;
  };

  const handleAddToCart = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!user) {
      const next = window.location.pathname;
      navigate(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    addToCart(product);
    setShowQuantity(true);
  };

  const handleIncrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      updateQuantity(product.id, 0);
      setShowQuantity(false);
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="block">
      <div className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
        <div className="block relative aspect-square overflow-hidden bg-gray-50">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://via.placeholder.com/400x400?text=No+Image";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FiShoppingCart className="h-12 w-12 text-gray-300" />
            </div>
          )}

          {isNew() && (
            <span className="absolute top-3 left-3 bg-indigo-600 text-white text-xs font-medium px-2.5 py-1 rounded-full shadow-md">
              NEW
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-medium text-gray-900 mb-1 hover:text-indigo-600 transition-colors">
            {product.name || "Unnamed Product"}
          </h3>

          <p className="text-sm text-gray-500 mb-3 line-clamp-2">
            {product.description || "No description"}
          </p>

          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900">
              GH₵ {product.price ? Number(product.price).toFixed(2) : "0.00"}
            </span>

            {showQuantity || quantity > 0 ? (
              <div className="flex items-center space-x-1 bg-gray-50 rounded-lg p-1">
                <button onClick={handleDecrement} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-white rounded-md transition-all">
                  <FiMinus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-medium text-gray-900">{quantity}</span>
                <button onClick={handleIncrement} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-white rounded-md transition-all" disabled={product.stock <= quantity}>
                  <FiPlus className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button onClick={handleAddToCart} disabled={product.stock === 0} className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all ${product.stock > 0 ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}>
                <FiShoppingCart className="h-4 w-4" />
                <span className="text-sm font-medium">Add</span>
              </button>
            )}
          </div>

          <div className="mt-3 flex items-center text-xs">
            {product.stock > 0 ? (
              <>
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="ml-1.5 text-gray-600">In Stock ({product.stock})</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                <span className="ml-1.5 text-gray-600">Out of Stock</span>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
