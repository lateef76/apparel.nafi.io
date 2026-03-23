// src/components/ProductCard.jsx
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { FiShoppingCart, FiPlus, FiMinus, FiHeart } from "react-icons/fi";
import type { Product } from "../types";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showQuantity, setShowQuantity] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  if (!product || !product.id) return null;

  const isFavorited = isInWishlist(product.id);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    setWishlistLoading(true);
    try {
      if (isFavorited) {
        await removeFromWishlist(product.id);
      } else {
        await addToWishlist(product.id);
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  const cartItemId = `${product.id}-nosize-nocolor`;
  const cartItem = cartItems.find((i) => i.cartItemId === cartItemId);
  const quantity = cartItem?.quantity || 0;

  const isNew = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return product.created_at && new Date(product.created_at) > thirtyDaysAgo;
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!user) {
      const next = window.location.pathname;
      navigate(`/login?next=${encodeURIComponent(next)}`);
      return;
    }

    // If the product has size or color options, redirect to the product detail page first
    const hasOptions = (product.sizes && product.sizes.length > 0 && !product.sizes.every((s: string) => s.toLowerCase() === "n/a")) || 
                     (product.colors && product.colors.length > 0 && !product.colors.every((c: string) => c.toLowerCase() === "n/a"));

    if (hasOptions) {
      navigate(`/product/${product.id}`);
      return;
    }

    addToCart(product);
    setShowQuantity(true);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(cartItemId, quantity + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantity > 1) {
      updateQuantity(cartItemId, quantity - 1);
    } else {
      updateQuantity(cartItemId, 0);
      setShowQuantity(false);
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="block">
      <div className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
        <div className="block relative aspect-square overflow-hidden bg-gray-50">
          {product.image_urls?.[0] || product.image_url ? (
            <img
              src={product.image_urls?.[0] || product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = "https://via.placeholder.com/400x400?text=No+Image";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FiShoppingCart className="h-12 w-12 text-gray-300" />
            </div>
          )}

          {isNew() && (
            <span className="absolute top-3 left-3 bg-primary-600 text-white text-xs font-medium px-2.5 py-1 rounded-full shadow-md z-10">
              NEW
            </span>
          )}

          <button
            onClick={handleToggleWishlist}
            disabled={wishlistLoading}
            className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-all duration-300 z-10 ${
              isFavorited
                ? "bg-primary-600 text-white"
                : "bg-white/80 text-gray-400 hover:text-primary-600 hover:bg-white"
            }`}
            title={isFavorited ? "Remove from Favourites" : "Add to Favourites"}
          >
            <FiHeart
              className={`h-4 w-4 sm:h-5 sm:w-5 ${isFavorited ? "fill-current" : ""}`}
            />
          </button>
        </div>

        <div className="p-4">
          <h3 className="font-medium text-gray-900 mb-1 hover:text-primary-600 transition-colors text-sm sm:text-base line-clamp-1 sm:line-clamp-2">
            {product.name || "Unnamed Product"}
          </h3>

          <p className="text-xs sm:text-sm text-gray-500 mb-3 line-clamp-2 hidden sm:-webkit-box">
            {product.description || "No description"}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-y-2">
            <span className="text-base sm:text-lg font-semibold text-gray-900">
              GH₵ {product.price ? Number(product.price).toFixed(2) : "0.00"}
            </span>

            {showQuantity || quantity > 0 ? (
              <div className="flex items-center space-x-1 bg-gray-50 rounded-lg p-1">
                <button onClick={handleDecrement} className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all">
                  <FiMinus className="h-4 w-4" />
                </button>
                <span className="w-6 sm:w-8 text-center text-sm sm:text-base font-medium text-gray-900">{quantity}</span>
                <button onClick={handleIncrement} className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all" disabled={product.stock <= quantity}>
                  <FiPlus className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button onClick={handleAddToCart} disabled={product.stock === 0} className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all ${product.stock > 0 ? "bg-primary-600 text-white hover:bg-primary-700" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}>
                <FiShoppingCart className="h-4 w-4" />
                <span className="text-sm font-medium">Add</span>
              </button>
            )}
          </div>

          <div className="mt-3 flex items-center text-xs">
            {product.stock > 0 ? (
              <>
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="ml-1.5 text-gray-600 truncate">In Stock ({product.stock})</span>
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
