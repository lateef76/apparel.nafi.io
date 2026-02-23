// src/pages/Search.tsx
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  searchProducts,
  getSearchSuggestions,
  getCategories,
  getPriceRange,
  type SearchFilters,
  type SearchSuggestion,
} from "../services/searchService";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";
import { FiSearch, FiFilter, FiX } from "react-icons/fi";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Filter state
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get("q") || "",
    category: searchParams.get("category") || "all",
    minPrice: Number(searchParams.get("minPrice")) || undefined,
    maxPrice: Number(searchParams.get("maxPrice")) || undefined,
    minRating: Number(searchParams.get("minRating")) || 0,
    inStock: searchParams.get("inStock") === "true",
    sortBy: (searchParams.get("sortBy") as any) || "name",
  });

  // Fetch categories and price range on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [cats, range] = await Promise.all([
          getCategories(),
          getPriceRange(),
        ]);
        setCategories(cats);
        setPriceRange(range);
      } catch (err) {
        console.error("Search metadata error:", err);
        setError("Failed to load filters. Please try again.");
      }
    };
    fetchMetadata();
  }, []);

  // Perform search when filters change
  useEffect(() => {
    const performSearch = async () => {
      setLoading(true);
      setError(null);
      try {
        const results = await searchProducts(filters);
        setProducts(results);
      } catch (error) {
        console.error("Search error:", error);
        setError("Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    performSearch();
  }, [filters]);

  // Get search suggestions
  const handleSearchInput = useCallback(async (value: string) => {
    setSearchQuery(value);
    if (value.length >= 2) {
      const sug = await getSearchSuggestions(value);
      setSuggestions(sug);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, []);

  // Apply filters
  const applyFilters = () => {
    const newFilters = { ...filters, query: searchQuery };
    setFilters(newFilters);
    setError(null);

    // Update URL params
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (newFilters.category !== "all")
      params.set("category", newFilters.category!);
    if (newFilters.minPrice)
      params.set("minPrice", String(newFilters.minPrice));
    if (newFilters.maxPrice)
      params.set("maxPrice", String(newFilters.maxPrice));
    if (newFilters.minRating)
      params.set("minRating", String(newFilters.minRating));
    if (newFilters.inStock) params.set("inStock", "true");
    if (newFilters.sortBy) params.set("sortBy", newFilters.sortBy);

    setSearchParams(params);
    setShowSuggestions(false);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchQuery("");
    setFilters({
      query: "",
      category: "all",
      minPrice: undefined,
      maxPrice: undefined,
      minRating: 0,
      inStock: false,
      sortBy: "name",
    });
    setSearchParams({});
    setError(null);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setSearchQuery(suggestion.text);
    if (suggestion.type === "category") {
      setFilters((prev) => ({ ...prev, category: suggestion.text }));
    }
    setShowSuggestions(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Search Bar */}
          <div className="relative">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg z-30 max-h-64 overflow-y-auto">
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                      >
                        <FiSearch className="text-gray-400" />
                        <span>{suggestion.text}</span>
                        <span className="ml-auto text-xs text-gray-500">
                          {suggestion.type}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={applyFilters}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Search
              </button>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FiFilter />
              </button>
            </div>
          </div>

          {/* Active Filters */}
          {(filters.category !== "all" ||
            filters.minPrice ||
            filters.maxPrice ||
            filters.minRating ||
            filters.inStock) && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-sm text-gray-600">Filters:</span>
              {filters.category !== "all" && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                  {filters.category}
                  <button
                    onClick={() => setFilters({ ...filters, category: "all" })}
                    className="ml-1"
                  >
                    <FiX size={14} />
                  </button>
                </span>
              )}
              {filters.minPrice && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                  Min: ${filters.minPrice}
                  <button
                    onClick={() =>
                      setFilters({ ...filters, minPrice: undefined })
                    }
                    className="ml-1"
                  >
                    <FiX size={14} />
                  </button>
                </span>
              )}
              {filters.maxPrice && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                  Max: ${filters.maxPrice}
                  <button
                    onClick={() =>
                      setFilters({ ...filters, maxPrice: undefined })
                    }
                    className="ml-1"
                  >
                    <FiX size={14} />
                  </button>
                </span>
              )}
              {(filters.minRating || 0) > 0 && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                  {filters.minRating}+ ★
                  <button
                    onClick={() => setFilters({ ...filters, minRating: 0 })}
                    className="ml-1"
                  >
                    <FiX size={14} />
                  </button>
                </span>
              )}
              {filters.inStock && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                  In Stock
                  <button
                    onClick={() => setFilters({ ...filters, inStock: false })}
                    className="ml-1"
                  >
                    <FiX size={14} />
                  </button>
                </span>
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside
            className={`lg:w-64 space-y-6 ${
              showFilters ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold mb-4">Category</h3>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold mb-4">Price Range</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600">Min Price</label>
                  <input
                    type="number"
                    value={filters.minPrice || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        minPrice: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                    placeholder={`$${priceRange.min}`}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Max Price</label>
                  <input
                    type="number"
                    value={filters.maxPrice || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        maxPrice: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                    placeholder={`$${priceRange.max}`}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold mb-4">Rating</h3>
              <div className="space-y-2">
                {[4, 3, 2, 1].map((rating) => (
                  <button
                    key={rating}
                    onClick={() =>
                      setFilters({ ...filters, minRating: rating })
                    }
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      filters.minRating === rating
                        ? "bg-blue-50 text-blue-700"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {rating}+ ★
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) =>
                    setFilters({ ...filters, inStock: e.target.checked })
                  }
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">In Stock Only</span>
              </label>
            </div>
          </aside>

          {/* Results */}
          <main className="flex-1">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            {/* Sort and Results Count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                {loading ? "Searching..." : `${products.length} products found`}
              </p>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters({ ...filters, sortBy: e.target.value as any })
                }
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="name">Name (A-Z)</option>
                <option value="price-asc">Price (Low to High)</option>
                <option value="price-desc">Price (High to Low)</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-lg shadow-sm h-96 animate-pulse"
                  />
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <FiSearch className="mx-auto text-gray-400 mb-4" size={48} />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your filters or search query
                </p>
                <button
                  onClick={clearFilters}
                  className="text-blue-600 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
