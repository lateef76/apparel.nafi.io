// src/pages/Bestsellers.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import ProductCard from "../components/ProductCard";
import { FiArrowLeft, FiStar } from "react-icons/fi";
import type { Product } from "../types";

export default function Bestsellers() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];

        const featured = data.filter((p) => p.isFeatured);
        const sorted = (featured.length > 0 ? featured : data).sort((a, b) => {
          const ratingA = a.rating || 0;
          const ratingB = b.rating || 0;
          if (ratingA === ratingB) {
            const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return timeB - timeA;
          }
          return ratingB - ratingA;
        });

        setProducts(sorted.slice(0, 24));
      } catch (error) {
        console.error("Error loading bestsellers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-sm text-gray-600 hover:text-primary-600 mb-4 transition-colors"
        >
          <FiArrowLeft className="mr-1" />
          Back to Shop
        </Link>

        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-primary-100 rounded-full p-3">
            <FiStar className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800">
              Bestsellers
            </h1>
            <p className="text-gray-600">Fan favorites and top-rated picks.</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-sm h-96 animate-pulse"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No bestsellers yet
            </h3>
            <p className="text-gray-600">Check back soon for top picks.</p>
          </div>
        )}
      </div>
    </div>
  );
}
