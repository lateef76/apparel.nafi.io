// src/pages/Sale.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, query, limit, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import ProductCard from "../components/ProductCard";
import { FiTag, FiArrowLeft } from "react-icons/fi";

export default function Sale() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSaleItems();
  }, []);

  async function fetchSaleItems() {
    try {
      // You need a 'discount' or 'sale_price' column in your products table
      // For now, let's simulate by getting random products
      const q = query(collection(db, "products"), limit(8));

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Add random discount for display purposes
      const withDiscount =
        data?.map((product) => ({
          ...product,
          discount: Math.floor(Math.random() * 30) + 10, // 10-40% off
        })) || [];

      setProducts(withDiscount);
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
          <FiTag className="mr-3 text-red-500" />
          Sale
        </h1>
        <p className="text-gray-600 mt-2">Limited time offers and markdowns</p>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">
            No sale items at the moment. Check back soon!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="relative">
              {product.discount && (
                <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                  {product.discount}% OFF
                </div>
              )}
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
