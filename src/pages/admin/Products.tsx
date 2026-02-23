// src/pages/admin/Products.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import {
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiSearch,
  FiPackage,
  FiAlertCircle,
} from "react-icons/fi";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const q = query(
        collection(db, "products"),
        orderBy("created_at", "desc"),
      );

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id) {
    if (
      !confirm(
        "Are you sure you want to delete this product? This action cannot be undone.",
      )
    )
      return;

    setDeleteLoading(id);
    try {
      await deleteDoc(doc(db, "products", id));

      // Refresh the list
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product");
    } finally {
      setDeleteLoading(null);
    }
  }

  // Filter products based on search
  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-neutral-800">
            Products
          </h1>
          <p className="text-neutral-500 mt-1">Manage your product inventory</p>
        </div>

        <Link to="/admin/products/create" className="btn-primary">
          <FiPlus className="h-5 w-5" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Search */}
      <div className="card-classic p-4">
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="   Search products by name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-classic pl-[3.5rem]"
          />
        </div>
      </div>

      {/* Products Table */}
      {filteredProducts.length === 0 ? (
        <div className="card-classic p-12 text-center">
          <div className="bg-neutral-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <FiPackage className="h-10 w-10 text-neutral-400" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-800 mb-2">
            No products found
          </h3>
          <p className="text-neutral-500 mb-6">
            {searchTerm
              ? "Try adjusting your search"
              : "Get started by adding your first product"}
          </p>
          {!searchTerm && (
            <Link
              to="/admin/products/create"
              className="btn-primary inline-flex"
            >
              <FiPlus className="h-5 w-5" />
              <span>Add Your First Product</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="card-classic overflow-hidden">
          {/* Mobile + Tablet: Card reflow */}
          <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="bg-white rounded-lg p-4 shadow-sm border border-neutral-100"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-neutral-100 rounded-lg overflow-hidden shrink-0">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiPackage className="h-5 w-5 text-neutral-400" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-neutral-800 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-neutral-500 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      {product.category ? (
                        <span className="badge-primary text-xs">
                          {product.category}
                        </span>
                      ) : (
                        <span className="text-neutral-400 text-xs">—</span>
                      )}
                      <span className="text-xs font-medium text-primary-700">
                        ${product.price?.toFixed(2)}
                      </span>
                      <span
                        className={
                          product.stock > 0
                            ? "text-success text-xs"
                            : "text-error text-xs"
                        }
                      >
                        Stock: {product.stock}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Link
                    to={`/admin/products/edit/${product.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs bg-info-light text-info rounded-lg hover:bg-info hover:text-white transition-colors"
                    style={{ minHeight: 44 }}
                  >
                    <FiEdit2 className="h-4 w-4" />
                    <span>Edit</span>
                  </Link>
                  <button
                    onClick={() => deleteProduct(product.id)}
                    disabled={deleteLoading === product.id}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs bg-error-light text-error rounded-lg hover:bg-error hover:text-white transition-colors disabled:opacity-50"
                    style={{ minHeight: 44 }}
                  >
                    {deleteLoading === product.id ? (
                      <>
                        <div className="w-4 h-4 border-2 border-error border-t-transparent rounded-full animate-spin"></div>
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <FiTrash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-neutral-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-neutral-100 rounded-lg overflow-hidden shrink-0">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FiPackage className="h-6 w-6 text-neutral-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-neutral-800">
                            {product.name}
                          </p>
                          <p className="text-sm text-neutral-500 line-clamp-1">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {product.category ? (
                        <span className="badge-primary">
                          {product.category}
                        </span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-primary-700">
                      ${product.price?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={
                          product.stock > 0 ? "text-success" : "text-error"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 text-sm bg-info-light text-info rounded-lg hover:bg-info hover:text-white transition-colors"
                      >
                        <FiEdit2 className="h-4 w-4" />
                        <span>Edit</span>
                      </Link>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        disabled={deleteLoading === product.id}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 text-sm bg-error-light text-error rounded-lg hover:bg-error hover:text-white transition-colors disabled:opacity-50"
                      >
                        {deleteLoading === product.id ? (
                          <>
                            <div className="w-4 h-4 border-2 border-error border-t-transparent rounded-full animate-spin"></div>
                            <span>Deleting...</span>
                          </>
                        ) : (
                          <>
                            <FiTrash2 className="h-4 w-4" />
                            <span>Delete</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
