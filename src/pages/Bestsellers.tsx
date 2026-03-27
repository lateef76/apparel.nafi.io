// src/pages/Bestsellers.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import ProductCard from "../components/ProductCard";
import { FiArrowLeft, FiStar } from "react-icons/fi";
import type { Product } from "../types";

export default function Bestsellers() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBestsellers = async () => {
      try {
        // Fetch all products
        const productsSnap = await getDocs(collection(db, "products"));
        const allProducts = productsSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];

        // Fetch last reset settings
        const settingsSnap = await getDoc(doc(db, "store_settings", "bestsellers"));
        const lastResetStr = settingsSnap.exists() ? settingsSnap.data()?.lastReset : null;
        const lastResetDate = lastResetStr ? new Date(lastResetStr) : null;

        // Fetch order_items to count units sold per product name
        const itemsSnap = await getDocs(collection(db, "order_items"));
        const soldMap: Record<string, number> = {};
        itemsSnap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          
          // Check if item was created after reset
          const itemDate = data.created_at ? new Date(data.created_at) : new Date(0);
          if (lastResetDate && itemDate < lastResetDate) {
            return;
          }

          if (data.product_name) {
            soldMap[data.product_name] =
              (soldMap[data.product_name] || 0) + (data.quantity || 1);
          }
        });

        // Sort products by units sold descending; fall back to newest if no sales
        const sorted = [...allProducts].sort((a: any, b: any) => {
          const soldA = soldMap[a.name] || 0;
          const soldB = soldMap[b.name] || 0;
          if (soldA !== soldB) return soldB - soldA;
          const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return timeB - timeA;
        });

        setProducts(sorted.slice(0, 24));
      } catch (error) {
        console.error("Error loading bestsellers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBestsellers();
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
