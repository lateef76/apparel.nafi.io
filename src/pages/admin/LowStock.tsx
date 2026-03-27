// src/pages/admin/LowStock.tsx
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { Link } from "react-router-dom";
import {
  FiAlertTriangle,
  FiPackage,
  FiArrowLeft,
  FiEdit2,
} from "react-icons/fi";

const LOW_STOCK_THRESHOLD = 5;

export default function LowStockPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLowStock() {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const all = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() as any }));
        const low = all
          .filter((p) => typeof p.stock === "number" && p.stock <= LOW_STOCK_THRESHOLD && p.stock >= 0)
          .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));
        setProducts(low);
      } catch (err) {
        console.error("Error fetching low stock products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchLowStock();
  }, []);

  const getStockBadge = (stock: number) => {
    if (stock <= 2) return "bg-red-100 text-red-700";
    return "bg-yellow-50 text-yellow-700";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-neutral-600">Loading low stock items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin"
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          title="Back to Dashboard"
        >
          <FiArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-serif font-bold text-neutral-800 flex items-center gap-3">
            <FiAlertTriangle className="h-7 w-7 text-yellow-600" />
            Low Stock Items
          </h1>
          <p className="text-neutral-500 mt-1">
            Products with {LOW_STOCK_THRESHOLD} or fewer units remaining
          </p>
        </div>
      </div>

      {/* Summary badge */}
      {products.length > 0 && (
        <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <FiAlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 text-sm">
            <span className="font-semibold">{products.length} product{products.length !== 1 ? "s" : ""}</span>{" "}
            {products.length !== 1 ? "are" : "is"} running low on stock and may need restocking soon.
          </p>
        </div>
      )}

      {/* Products table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <FiPackage className="h-16 w-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">All stocked up!</h3>
            <p className="text-gray-400 text-sm">No products are currently low on stock.</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">Product</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">Category</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">Price</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase">Stock</th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-neutral-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {product.images?.[0] || product.image ? (
                            <img
                              src={product.images?.[0] || product.image}
                              alt={product.name}
                              className="w-10 h-10 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                              <FiPackage className="h-5 w-5 text-gray-400" />
                            </div>
                          )}
                          <p className="font-medium text-gray-800 truncate max-w-[200px]">{product.name}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-500 capitalize">{product.category || "—"}</td>
                      <td className="px-6 py-4 text-sm font-medium text-primary-700">GH₵ {Number(product.price || 0).toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${getStockBadge(product.stock)}`}>
                          {product.stock} left
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/admin/products/edit/${product.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-500 text-primary-900 text-xs font-semibold rounded-lg hover:bg-primary-600 transition-all shadow-sm"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                          Edit Stock
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden grid grid-cols-1 gap-3 p-4">
              {products.map((product) => (
                <div key={product.id} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center gap-3 mb-3">
                    {product.images?.[0] || product.image ? (
                      <img src={product.images?.[0] || product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                        <FiPackage className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{product.name}</p>
                      <p className="text-sm text-gray-500 capitalize">{product.category || "No category"}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${getStockBadge(product.stock)}`}>
                      {product.stock} left
                    </span>
                    <Link
                      to={`/admin/products/edit/${product.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-500 text-primary-900 text-xs font-semibold rounded-lg hover:bg-primary-600"
                    >
                      <FiEdit2 className="h-3.5 w-3.5" />
                      Edit Stock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
