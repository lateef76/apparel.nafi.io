// src/pages/Shop.jsx
import { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import ProductCard from "../components/ProductCard";
import type { Product } from "../types";
import {
  FiFilter,
  FiSearch,
  FiX,
  FiClock,
  FiTag,
  FiArrowLeft,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";

export default function Shop() {
  const [searchParams] = useSearchParams();
  const filter = searchParams.get("filter");
  const categoryParam = searchParams.get("category");

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Add timeout to prevent infinite loading
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (loading) {
        setError("Loading is taking too long. Please check your connection.");
        setLoading(false);
      }
    }, 10000); // 10 second timeout

    return () => clearTimeout(timeoutId);
  }, [loading]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let q;

      if (filter === "new") {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        q = query(
          collection(db, "products"),
          where("created_at", ">=", thirtyDaysAgo.toISOString()),
          orderBy("created_at", "desc"),
        );
      } else if (filter === "sale") {
        q = query(collection(db, "products"), orderBy("created_at", "desc"));
      } else {
        q = query(collection(db, "products"), orderBy("created_at", "desc"));
      }

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Product, 'id'>),
      }));

      if (!data || data.length === 0) {
        setProducts([]);
        setCategories([]);
        return;
      }

      let processedData = data || [];
      if (filter === "sale") {
        processedData = processedData.slice(0, 12).map((product) => ({
          ...product,
          discount: Math.floor(Math.random() * 30) + 10,
        }));
      }

      setProducts(processedData);

      const uniqueCategories = [
        ...new Set(data.map((p) => p.category).filter(Boolean)),
      ] as string[];
      setCategories(uniqueCategories);
    } catch (error: any) {
      console.error("Error fetching products:", error);
      setError(error.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || 
        product.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchTerm]);

  // Show error state
  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <FiAlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Oops! Something went wrong
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchProducts();
            }}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 inline-flex items-center space-x-2"
          >
            <FiRefreshCw className="h-5 w-5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex justify-center items-center py-20">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary-600 border-r-transparent"></div>
        </div>
        <p className="mt-4 text-gray-600">Loading amazing products...</p>
      </div>
    );
  }

  const getPageTitle = () => {
    if (filter === "new") return "New Arrivals";
    if (filter === "sale") return "Sale";
    return "Our Products";
  };

  const getPageDescription = () => {
    if (filter === "new")
      return "Discover our latest styles from the past 30 days";
    if (filter === "sale") return "Limited time offers and exclusive markdowns";
    return "Browse our complete collection of fashion and accessories";
  };

  const getPageIcon = () => {
    if (filter === "new") return <FiClock className="text-primary-600 mr-2" />;
    if (filter === "sale") return <FiTag className="text-red-500 mr-2" />;
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        {filter && (
          <Link
            to="/shop"
            className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 mb-4 transition-colors"
          >
            <FiArrowLeft className="mr-1" />
            Back to all products
          </Link>
        )}

        <div className="flex items-center">
          {getPageIcon()}
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
            {getPageTitle()}
          </h1>
        </div>
        <p className="text-gray-600 mt-2">{getPageDescription()}</p>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-8">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden w-full flex items-center justify-center space-x-2 bg-white border border-gray-200 rounded-lg px-4 py-3 mb-4 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <FiFilter />
          <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>
        </button>

        <div className={`${showFilters ? "block" : "hidden"} md:block`}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-4/5 relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="   Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-[3.5rem] pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="select-kit w-full md:w-1/5"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active filters display */}
      {(filter || searchTerm || selectedCategory !== "all") && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">Active filters:</span>
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="inline-flex items-center space-x-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
              <span>{products.length} Products Found</span>
            </span>
          </div>
          {filter && (
            <span className="inline-flex items-center space-x-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
              {filter === "new" ? "New Arrivals" : "Sale"}
              <Link to="/shop" className="ml-1 hover:text-primary-900">
                <FiX className="h-3 w-3" />
              </Link>
            </span>
          )}
          {selectedCategory !== "all" && (
            <span className="inline-flex items-center space-x-1 bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
              Category: {selectedCategory}
              <button
                onClick={() => setSelectedCategory("all")}
                className="ml-1 hover:text-gray-900"
              >
                <FiX className="h-3 w-3" />
              </button>
            </span>
          )}
          {searchTerm && (
            <span className="inline-flex items-center space-x-1 bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
              Search: "{searchTerm}"
              <button
                onClick={() => setSearchTerm("")}
                className="ml-1 hover:text-gray-900"
              >
                <FiX className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 text-lg mb-2">No products found</p>
          <p className="text-gray-400 text-sm mb-6">
            Try adjusting your search or filter
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
            }}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="relative group">
                {product.discount && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10 shadow-md">
                    {product.discount}% OFF
                  </div>
                )}

                <ProductCard product={product} />
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500 mt-8 text-center">
            Showing {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </>
      )}
    </div>
  );
}
