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
import ProductCard from "../components/ProductCard";
import {
  FiShoppingCart,
  FiArrowLeft,
  FiPackage,
  FiTag,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [recommendations, setRecommendations] = useState([]);
  const { addToCart } = useCart();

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

      const productData = { id: docSnap.id, ...docSnap.data() };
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
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((p) => p.id !== id); // Exclude current product

        setRecommendations(items.slice(0, 4));
      }
    } catch (error) {
      setError(error.message);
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
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 inline-flex items-center space-x-2"
          >
            <FiArrowLeft className="h-4 w-4" />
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
          <div className="bg-white rounded-xl shadow-sm border p-4">
            {(product.images && product.images.length > 0) ||
            product.image_url ? (
              <img
                src={
                  product.images && product.images.length > 0
                    ? product.images[selectedImageIndex]
                    : product.image_url
                }
                alt={product.name}
                className="w-full h-auto object-cover rounded-lg"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://via.placeholder.com/600x600?text=No+Image";
                }}
              />
            ) : (
              <div className="w-full h-96 bg-gray-200 flex items-center justify-center rounded-lg">
                <FiPackage className="h-16 w-16 text-gray-400" />
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImageIndex === index
                      ? "border-indigo-600 ring-2 ring-indigo-200"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-20 object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://via.placeholder.com/100x100?text=No+Image";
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
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm inline-flex items-center space-x-1">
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
            <span className="text-4xl font-bold text-indigo-600">
              GH₵ {Number(product.price).toFixed(2)}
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

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-3">Description</h2>
            <p className="text-gray-600 whitespace-pre-line leading-relaxed">
              {product.description || "No description available"}
            </p>
          </div>

          {/* Add to cart button */}
          <button
            onClick={() => {
              addToCart(product);
              // Optional: Show success message
              alert(`${product.name} added to cart!`);
            }}
            disabled={product.stock === 0}
            className={`w-full py-4 px-6 rounded-lg text-white font-semibold text-lg transition-all flex items-center justify-center space-x-3 ${
              product.stock > 0
                ? "bg-blue-600 hover:bg-blue-700 hover:scale-105"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            <FiShoppingCart className="h-6 w-6" />
            <span>{product.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
          </button>

          {/* Additional info */}
          <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <FiPackage className="h-4 w-4" />
              <span>Free shipping</span>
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
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center space-x-1"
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
