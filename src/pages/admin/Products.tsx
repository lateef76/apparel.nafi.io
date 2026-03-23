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
  updateDoc,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import {
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiPackage,
  FiStar,
} from "react-icons/fi";
import Modal from "../../components/common/Modal";

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "info" | "danger" | "success" | "warning";
    onConfirm?: () => void;
    showCancel?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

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
    } catch (error: any) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleFeatured(id: string, currentStatus: boolean) {
    try {
      await updateDoc(doc(db, "products", id), {
        isFeatured: !currentStatus
      });
      fetchProducts();
    } catch (error) {
      console.error("Error toggling featured status:", error);
    }
  }

  async function deleteProduct(id: string) {
    setModalConfig({
      isOpen: true,
      title: "Delete Product",
      message: "Are you sure you want to delete this product? This action cannot be undone.",
      type: "danger",
      showCancel: true,
      onConfirm: async () => {
        setDeleteLoading(id);
        try {
          await deleteDoc(doc(db, "products", id));
          fetchProducts();
        } catch (error: any) {
          console.error("Error deleting product:", error);
          setModalConfig({
            isOpen: true,
            title: "Error",
            message: "Failed to delete product. Please try again.",
            type: "danger",
            showCancel: false,
          });
        } finally {
          setDeleteLoading(null);
        }
      },
    });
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

        <Link
          to="/admin/products/create"
          className="w-12 h-12 flex items-center justify-center bg-primary-500 text-primary-900 rounded-xl hover:bg-primary-600 transition-all shadow-md active:scale-95 group"
          title="Add New Product"
        >
          <FiPlus className="h-6 w-6 group-hover:scale-110 transition-transform" />
        </Link>
      </div>

      {/* Search */}
      <div className="card-classic p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by product name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-classic px-4"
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
                    {product.image_urls?.[0] || product.image_url ? (
                      <img
                        src={product.image_urls?.[0] || product.image_url}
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
                    <p className="font-medium text-neutral-800 truncate flex items-center gap-2">
                      {product.name}
                      {product.isFeatured && (
                        <FiStar className="h-3 w-3 text-yellow-500 fill-current" title="Featured on Homepage" />
                      )}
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
                        <span className="text-neutral-400 text-xs text-center">N/A</span>
                      )}
                      <span className="text-xs font-medium text-primary-700">
                        GH₵{typeof product.price === 'number' ? product.price.toFixed(2) : Number(product.price || 0).toFixed(2)}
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
                  <button
                    onClick={() => toggleFeatured(product.id, product.isFeatured || false)}
                    className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all shadow-md active:scale-95 ${
                      product.isFeatured ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                    title={product.isFeatured ? "Unfeature Product" : "Feature Product"}
                  >
                    <FiStar className={`h-5 w-5 ${product.isFeatured ? "fill-current" : ""}`} />
                  </button>
                  <Link
                    to={`/admin/products/edit/${product.id}`}
                    className="w-10 h-10 flex items-center justify-center bg-primary-500 text-primary-900 rounded-lg hover:bg-primary-600 transition-all shadow-md active:scale-95"
                    title="Edit Product"
                  >
                    <FiEdit2 className="h-5 w-5" />
                  </Link>
                  <button
                    onClick={() => deleteProduct(product.id)}
                    disabled={deleteLoading === product.id}
                    className="w-10 h-10 flex items-center justify-center bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-md active:scale-95 disabled:opacity-50"
                    title="Delete Product"
                  >
                    {deleteLoading === product.id ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <FiTrash2 className="h-5 w-5" />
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
                          {product.image_urls?.[0] || product.image_url ? (
                            <img
                              src={product.image_urls?.[0] || product.image_url}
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
                          <p className="font-medium text-neutral-800 flex items-center gap-2">
                            {product.name}
                            {product.isFeatured && (
                              <FiStar className="h-3 w-3 text-yellow-500 fill-current" title="Featured on Homepage" />
                            )}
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
                        <span className="text-neutral-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-primary-700">
                      GH₵{typeof product.price === 'number' ? product.price.toFixed(2) : Number(product.price || 0).toFixed(2)}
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
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => toggleFeatured(product.id, product.isFeatured || false)}
                          className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all shadow-sm active:scale-95 ${
                            product.isFeatured ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                          title={product.isFeatured ? "Unfeature Product" : "Feature Product"}
                        >
                          <FiStar className={`h-4 w-4 ${product.isFeatured ? "fill-current" : ""}`} />
                        </button>
                        <Link
                          to={`/admin/products/edit/${product.id}`}
                          className="w-9 h-9 flex items-center justify-center bg-primary-500 text-primary-900 rounded-lg hover:bg-primary-600 transition-all shadow-sm active:scale-95"
                          title="Edit Product"
                        >
                          <FiEdit2 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          disabled={deleteLoading === product.id}
                          className="w-9 h-9 flex items-center justify-center bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                          title="Delete Product"
                        >
                          {deleteLoading === product.id ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <FiTrash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Modal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        showCancel={modalConfig.showCancel}
      />
    </div>
  );
}
