// src/pages/ProductDetail.jsx
import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { Product } from "../types";
import ProductCard from "../components/ProductCard";
import {
  FiShoppingCart,
  FiHeart,
  FiArrowLeft,
  FiPackage,
  FiTag,
  FiCheckCircle,
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const isFavorited = product ? isInWishlist(product.id) : false;

  const handleToggleWishlist = async () => {
    if (!product) return;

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

  const getVariantPrice = useCallback(() => {
    if (!product) return 0;
    if (!product.variants || product.variants.length === 0) return product.price;

    const variant = product.variants.find(
      (v) =>
        (selectedSize ? v.size === selectedSize : true) &&
        (selectedColor ? v.color === selectedColor : true)
    );

    return variant ? variant.price : product.price;
  }, [product, selectedSize, selectedColor]);

  const currentPrice = getVariantPrice();

  const handleAddToCart = () => {
    if (!product) return;
    if (product.sizes?.length && !selectedSize) {
      alert("Please select a size first");
      return;
    }
    if (product.colors?.length && !selectedColor) {
      alert("Please select a color first");
      return;
    }
    
    addToCart(
      { ...product, price: currentPrice }, 
      selectedSize, 
      selectedColor
    );
  };

  const fetchProduct = useCallback(async () => {
    if (!id) {
      setError("No product ID provided");
      setLoading(false);
      return;
    }

    try {
      const docRef = doc(db, "products", id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error("Product not found");
      }

      const productData = { id: docSnap.id, ...docSnap.data() } as Product;
      setProduct(productData);

      // Fetch recommendations (same category or recent products)
      if (productData.category) {
        const q = query(
          collection(db, "products"),
          where("category", "==", productData.category),
          limit(5),
        );
        const querySnapshot = await getDocs(q);
        const items = querySnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as Product))
          .filter((p) => p.id !== id); // Exclude current product

        setRecommendations(items.slice(0, 4));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-gray-600 text-lg">Loading product...</div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <FiAlertCircle className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600 mb-4">Oops!</h2>
          <p className="text-gray-600 mb-6">{error || "Product not found"}</p>
          <button
            onClick={() => navigate("/shop")}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 inline-flex items-center space-x-2 transition-colors duration-300 shadow-md hover:shadow-lg"
          >
            <FiArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Shop</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back button */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/shop")}
          className="text-gray-600 hover:text-gray-900 flex items-center space-x-2"
        >
          <FiArrowLeft className="h-5 w-5" />
          <span>Back to Shop</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Image Section */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="bg-white rounded-xl shadow-sm border p-4 relative group/slider">
            {(product.image_urls && product.image_urls.length > 0) ||
            product.image_url ? (
              <div className="relative overflow-hidden rounded-lg bg-gray-50 flex items-center justify-center h-[400px] sm:h-[500px]">
                <img
                  src={
                    product.image_urls && product.image_urls.length > 0
                      ? product.image_urls[selectedImageIndex]
                      : product.image_url
                  }
                  alt={product.name}
                  className="max-w-full max-h-full object-contain"
                  onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null;
                    target.src = "https://via.placeholder.com/600x600?text=No+Image";
                  }}
                />

                {/* Navigation Arrows */}
                {product.image_urls && product.image_urls.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedImageIndex((prev) => 
                          prev === 0 ? product.image_urls!.length - 1 : prev - 1
                        );
                      }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md text-gray-800 opacity-0 group-hover/slider:opacity-100 transition-all hover:bg-white active:scale-90"
                    >
                      <FiChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedImageIndex((prev) => 
                          prev === product.image_urls!.length - 1 ? 0 : prev + 1
                        );
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md text-gray-800 opacity-0 group-hover/slider:opacity-100 transition-all hover:bg-white active:scale-90"
                    >
                      <FiChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="w-full h-96 bg-gray-200 flex items-center justify-center rounded-lg">
                <FiPackage className="h-16 w-16 text-gray-400" />
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.image_urls && product.image_urls.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.image_urls.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImageIndex === index
                      ? "border-primary-600 ring-2 ring-primary-100"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-20 object-cover"
                    onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = "https://via.placeholder.com/100x100?text=No+Image";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info Section */}
        <div>
          {/* Category badge */}
          {product.category && (
            <div className="mb-4">
              <span className="bg-primary-50 text-primary-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center space-x-2 border border-primary-100 shadow-sm">
                <FiTag className="h-3 w-3" />
                <span>{product.category}</span>
              </span>
            </div>
          )}

          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            {product.name}
          </h1>

          {/* Price and stock status */}
          <div className="mb-6 flex items-center space-x-4">
            <span className="text-4xl font-bold text-primary-600">
              GH₵ {Number(currentPrice).toFixed(2)}
            </span>
            {product.stock > 0 ? (
              <span className="text-green-600 flex items-center space-x-1">
                <FiCheckCircle className="h-5 w-5" />
                <span>{product.stock} in stock</span>
              </span>
            ) : (
              <span className="text-red-600 flex items-center space-x-1">
                <FiAlertCircle className="h-5 w-5" />
                <span>Out of stock</span>
              </span>
            )}
          </div>

          {/* Options: Sizes & Colors */}
          <div className="space-y-6 mb-8">
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
                  Select Size
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg border-2 transition-all ${
                        selectedSize === size
                          ? "border-primary-600 bg-primary-50 text-primary-700 shadow-sm"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors && product.colors.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
                  Available Colors
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg border-2 transition-all ${
                        selectedColor === color
                          ? "border-primary-600 bg-primary-50 text-primary-700 shadow-sm"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-3">Description</h2>
            <p className="text-gray-600 whitespace-pre-line leading-relaxed">
              {product.description || "No description available"}
            </p>
          </div>

          {/* Add to cart section */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 py-4 px-6 rounded-2xl text-white font-bold text-xl transition-all duration-300 flex items-center justify-center space-x-3 shadow-xl hover:shadow-primary-200/50 ${
                product.stock > 0
                  ? "bg-gradient-to-r from-primary-700 to-primary-500 hover:from-primary-600 hover:to-primary-400 hover:scale-[1.02] transform active:scale-95"
                  : "bg-gray-300 cursor-not-allowed grayscale"
              }`}
            >
              <FiShoppingCart className={`h-6 w-6 ${product.stock > 0 ? 'animate-pulse' : ''}`} />
              <span>{product.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
            </button>

            <button
              onClick={handleToggleWishlist}
              disabled={wishlistLoading}
              className={`w-14 h-14 border-2 rounded-xl flex items-center justify-center transition-all ${
                isFavorited
                  ? "bg-primary-50 border-primary-200 text-primary-600"
                  : "border-gray-200 text-gray-400 hover:border-primary-200 hover:text-primary-600"
              }`}
              title={isFavorited ? "Remove from Favourites" : "Add to Favourites"}
            >
              <FiHeart
                className={`h-6 w-6 ${isFavorited ? "fill-current" : ""}`}
              />
            </button>
          </div>

          {/* Additional info */}
          <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <FiPackage className="h-4 w-4" />
              <span>Free delivery</span>
            </div>
            <div className="flex items-center space-x-2">
              <FiCheckCircle className="h-4 w-4" />
              <span>30-day returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Recommendations */}
      {recommendations.length > 0 && (
        <div className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-serif font-bold text-gray-800">
              You May Also Like
            </h2>
            <Link
              to={`/shop?category=${product.category}`}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>View all</span>
              <FiArrowLeft className="rotate-180 h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
