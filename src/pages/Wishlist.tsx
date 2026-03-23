// src/pages/Wishlist.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../hooks/useWishlist";
import { useCart } from "../hooks/useCart";
import {
  FiHeart,
  FiShoppingCart,
  FiTrash2,
  FiShoppingBag,
  FiArrowLeft,
  FiCheckCircle,
} from "react-icons/fi";

export default function Wishlist() {
  const { wishlist, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [movingToCart, setMovingToCart] = useState<string | null>(null);

  async function handleAddFromWishlistToCart(productId: string) {
    const item = wishlist.find((w) => w.productId === productId);
    if (!item?.product) return;

    setMovingToCart(productId);
    addToCart(item.product);
    // Removed: await removeFromWishlist(productId);

    // Give brief feedback before resetting
    setTimeout(() => {
      setMovingToCart(null);
    }, 1500);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-12 sm:py-16">
            <FiHeart className="mx-auto h-16 w-16 sm:h-20 sm:w-20 text-gray-400 mb-4" />
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mb-2">
              Your Wishlist is Empty
            </h2>
            <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">
              Save items you love for later!
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm sm:text-base"
            >
              <FiArrowLeft className="mr-2" />
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-gray-900 flex items-center">
            <FiHeart className="mr-2 sm:mr-3 h-6 w-6 sm:h-8 sm:w-8" />
            My Wishlist
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
            {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
          </p>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {wishlist.map((item) => {
            if (!item.product) return null;

            const product = item.product;
            const imageUrl =
              product.image_urls?.[0] ||
              product.image_url ||
              "/placeholder.png";

            return (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
              >
                {/* Product Image */}
                <Link
                  to={`/product/${product.id}`}
                  className="block relative aspect-square overflow-hidden"
                >
                  <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {product.stock === 0 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-white px-3 py-1 rounded-full text-sm font-medium">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </Link>

                {/* Product Info */}
                <div className="p-2 sm:p-3">
                  <Link
                    to={`/product/${product.id}`}
                    className="block mb-1 sm:mb-2"
                  >
                    <h3 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1 text-xs sm:text-sm">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-3">
                    <p className="text-sm sm:text-base font-bold text-gray-900">
                      GH₵{product.price.toFixed(2)}
                    </p>
                    {product.stock !== undefined &&
                      product.stock > 0 &&
                      product.stock < 10 && (
                        <span className="text-[10px] text-orange-600 font-medium">
                          {product.stock} left
                        </span>
                      )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddFromWishlistToCart(product.id)}
                      disabled={
                        product.stock === 0 || movingToCart === product.id
                      }
                      className={`flex-1 flex items-center justify-center px-2 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 text-[10px] sm:text-xs font-medium ${
                        movingToCart === product.id
                          ? "bg-primary-600 text-white"
                          : "bg-primary-600 text-white hover:bg-primary-700"
                      }`}
                    >
                      {movingToCart === product.id ? (
                        <>
                          <FiCheckCircle className="mr-1.5 sm:mr-2" />
                          Added!
                        </>
                      ) : (
                        <>
                          <FiShoppingCart className="mr-1.5 sm:mr-2" />
                          Add to Cart
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      title="Remove from wishlist"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Added Date */}
                  <p className="text-xs text-gray-500 mt-2">
                    Added {new Date(item.addedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Shopping */}
        <div className="mt-8 sm:mt-12 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center px-6 py-3 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base font-medium"
          >
            <FiShoppingBag className="mr-2" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
