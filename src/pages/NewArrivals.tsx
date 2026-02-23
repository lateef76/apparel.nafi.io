// src/pages/NewArrivals.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import ProductCard from "../components/ProductCard";
import { FiClock, FiArrowLeft } from "react-icons/fi";

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNewArrivals();
  }, []);

  async function fetchNewArrivals() {
    try {
      // Get products from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const q = query(
        collection(db, "products"),
        where("created_at", ">=", thirtyDaysAgo.toISOString()),
        orderBy("created_at", "desc"),
      );

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setProducts(data || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          to="/shop"
          className="text-indigo-600 hover:text-indigo-700 flex items-center space-x-1 mb-4"
        >
          <FiArrowLeft />
          <span>Back to Shop</span>
        </Link>
        <h1 className="text-3xl font-serif font-bold text-gray-800 flex items-center">
          <FiClock className="mr-3 text-indigo-600" />
          New Arrivals
        </h1>
        <p className="text-gray-600 mt-2">
          Discover our latest styles from the past 30 days
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No new arrivals yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
