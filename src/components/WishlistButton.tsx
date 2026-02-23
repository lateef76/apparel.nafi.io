// src/components/WishlistButton.tsx
import { useState, useEffect } from "react";
import { FiHeart } from "react-icons/fi";
import { useWishlist } from "../hooks/useWishlist";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface WishlistButtonProps {
  productId: string;
  variant?: "default" | "large" | "icon-only";
  className?: string;
}

export default function WishlistButton({
  productId,
  variant = "default",
  className = "",
}: WishlistButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [isLoading, setIsLoading] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    setInWishlist(isInWishlist(productId));
  }, [productId, isInWishlist]);

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/login");
      return;
    }

    setIsLoading(true);
    try {
      if (inWishlist) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(productId);
      }
      setInWishlist(!inWishlist);
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (variant === "icon-only") {
    return (
      <button
        onClick={handleToggle}
        disabled={isLoading}
        className={`p-2 rounded-full transition-all duration-200 ${
          inWishlist
            ? "bg-red-50 text-red-600 hover:bg-red-100"
            : "bg-white text-gray-600 hover:bg-gray-50"
        } ${isLoading ? "opacity-50 cursor-wait" : ""} ${className}`}
        title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
      >
        <FiHeart className={`w-5 h-5 ${inWishlist ? "fill-current" : ""}`} />
      </button>
    );
  }

  if (variant === "large") {
    return (
      <button
        onClick={handleToggle}
        disabled={isLoading}
        className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
          inWishlist
            ? "bg-red-50 text-red-600 hover:bg-red-100 border-2 border-red-200"
            : "bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-300"
        } ${isLoading ? "opacity-50 cursor-wait" : ""} ${className}`}
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-current border-t-transparent" />
        ) : (
          <FiHeart className={`w-5 h-5 ${inWishlist ? "fill-current" : ""}`} />
        )}
        <span className="text-sm sm:text-base">
          {inWishlist ? "In Wishlist" : "Add to Wishlist"}
        </span>
      </button>
    );
  }

  // Default variant
  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
        inWishlist
          ? "bg-red-50 text-red-600 hover:bg-red-100"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      } ${isLoading ? "opacity-50 cursor-wait" : ""} ${className}`}
    >
      {isLoading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
      ) : (
        <FiHeart className={`w-4 h-4 ${inWishlist ? "fill-current" : ""}`} />
      )}
      <span>{inWishlist ? "Saved" : "Save"}</span>
    </button>
  );
}
