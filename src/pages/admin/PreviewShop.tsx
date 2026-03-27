// src/pages/admin/PreviewShop.tsx
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import {
  FiAlertCircle,
  FiFilter,
  FiTag,
  FiShoppingCart,
} from "react-icons/fi";

export default function PreviewShop() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");


  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");
      const querySnapshot = await getDocs(collection(db, "products"));
      const productsList = querySnapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(productsList);
    } catch (err: any) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const categories = [
    "all",
    ...Array.from(
      new Set(products.map((p: any) => p.category).filter(Boolean))
    ).sort(),
  ];

  const filteredProducts = products.filter((product: any) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading shop preview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center max-w-md">
          <FiAlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-800 font-medium mb-2">Error</p>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 p-3 sm:p-4 md:p-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-900 rounded-2xl p-4 sm:p-6 md:p-8 text-white shadow-xl relative overflow-hidden border border-primary-400/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-2">
            Shop Preview
          </h1>
          <p className="text-primary-50 font-medium opacity-90 text-sm sm:text-base">
            See how your products appear to customers. This is a live preview.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Products
            </label>
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search products..."
                className="w-full px-4 py-2 sm:py-3 border-2 border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-600 transition-all text-sm sm:text-base outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 sm:py-3 border-2 border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-600 transition-all text-sm sm:text-base outline-none appearance-none bg-white"
            >
              <option value="all">All Categories</option>
              {categories.filter(c => c !== "all").map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <FiFilter className="h-5 w-5" />
          <span className="font-medium">
            {filteredProducts.length} product
            {filteredProducts.length !== 1 ? "s" : ""} found
          </span>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-10 md:p-12 text-center">
          <FiShoppingCart className="h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No products found
          </h3>
          <p className="text-gray-500">
            {searchTerm || selectedCategory !== "all"
              ? "Try adjusting your filters"
              : "No products have been added yet"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg hover:border-primary-200 transition-all duration-300 group"
            >
              {/* Image */}
              <div className="relative h-40 sm:h-48 md:h-56 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiShoppingCart className="h-12 w-12 text-gray-300" />
                  </div>
                )}

                {/* Discount Badge */}
                {product.discount && (
                  <div className="absolute top-3 right-3 bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    -{product.discount}%
                  </div>
                )}

                {/* Stock Status */}
                {product.stock === 0 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-3 sm:p-4">
                {/* Category */}
                {product.category && (
                  <div className="flex items-center space-x-1 mb-2">
                    <FiTag className="h-3 w-3 text-primary-600" />
                    <span className="text-xs font-medium text-primary-600 uppercase tracking-wide">
                      {product.category}
                    </span>
                  </div>
                )}

                {/* Name */}
                <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                  {product.name}
                </h3>

                {/* Description */}
                <p className="text-xs sm:text-sm text-gray-500 mb-3 line-clamp-2">
                  {product.description}
                </p>

                {/* Pricing */}
                <div className="space-y-2 mb-4">
                  {product.old_price && (
                    <div className="flex items-center space-x-2">
                      <span className="text-xs line-through text-gray-400">
                        GH₵ {product.old_price.toFixed(2)}
                      </span>
                      {product.discount && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-medium">
                          Save {product.discount}%
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-baseline space-x-2">
                    <span className="text-base sm:text-lg md:text-xl font-bold text-primary-600">
                      GH₵ {(product.new_price || product.price || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Stock */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>
                    {product.stock !== undefined
                      ? `${product.stock} in stock`
                      : "Stock unknown"}
                  </span>
                </div>

                {/* Add to Cart Button */}
                <button
                  disabled={product.stock === 0}
                  className={`w-full py-2 px-4 rounded-lg font-semibold transition-all duration-200 text-sm ${
                    product.stock === 0
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:shadow-lg hover:from-primary-700 hover:to-primary-800"
                  }`}
                >
                  {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
