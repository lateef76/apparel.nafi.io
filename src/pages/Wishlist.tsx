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
} from "react-icons/fi";

export default function Wishlist() {
  const { wishlist, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [movingToCart, setMovingToCart] = useState<string | null>(null);

  async function handleMoveToCart(productId: string) {
    const item = wishlist.find((w) => w.productId === productId);
    if (!item?.product) return;

    setMovingToCart(productId);
    addToCart(item.product);
    await removeFromWishlist(productId);
    setMovingToCart(null);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading wishlist...</p>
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
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm sm:text-base"
            >
              <FiShoppingBag className="mr-2" />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {wishlist.map((item) => {
            if (!item.product) return null;

            const product = item.product;
            const imageUrl =
              product.images?.[0] || product.imageUrl || "/placeholder.png";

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
                <div className="p-3 sm:p-4">
                  <Link to={`/product/${product.id}`} className="block mb-2">
                    <h3 className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 text-sm sm:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between mb-3">
                    <p className="text-lg sm:text-xl font-bold text-gray-900">
                      ${product.price.toFixed(2)}
                    </p>
                    {product.stock !== undefined &&
                      product.stock > 0 &&
                      product.stock < 10 && (
                        <span className="text-xs text-orange-600 font-medium">
                          Only {product.stock} left
                        </span>
                      )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleMoveToCart(product.id)}
                      disabled={
                        product.stock === 0 || movingToCart === product.id
                      }
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm font-medium"
                    >
                      {movingToCart === product.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                          Adding...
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
