// src/pages/admin/EditProduct.jsx
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ImageUpload from "./ImageUpload";
import { FiSave, FiX, FiPackage, FiTag, FiAlertCircle } from "react-icons/fi";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    stock: "",
    image_url: "",
  });

  const categories = [
    "electronics",
    "clothing",
    "books",
    "home",
    "sports",
    "beauty",
    "toys",
    "food",
    "other",
  ];

  const fetchProduct = useCallback(async () => {
    try {
      const docRef = doc(db, "products", id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error("Product not found");
      }

      const data = docSnap.data();
      setFormData({
        name: data.name || "",
        price: data.price?.toString() || "",
        description: data.description || "",
        category: data.category || "",
        stock: data.stock?.toString() || "",
        image_url: data.image_url || "",
      });
    } catch (error) {
      setError("Failed to load product");
      console.error("Error fetching product:", error);
    } finally {
      setFetchLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  function handleImageUploaded(url) {
    setFormData((prev) => ({ ...prev, image_url: url }));
  }

  function handleImageRemove() {
    setFormData((prev) => ({ ...prev, image_url: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!formData.name || !formData.price || !formData.description) {
      setError("Please fill in all required fields");
      setLoading(false);
      return;
    }

    if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
      setError("Please enter a valid price");
      setLoading(false);
      return;
    }

    try {
      const productRef = doc(db, "products", id);
      await updateDoc(productRef, {
        name: formData.name,
        price: parseFloat(formData.price),
        description: formData.description,
        category: formData.category || null,
        stock: parseInt(formData.stock) || 0,
        image_url: formData.image_url || null,
      });

      navigate("/admin/products");
    } catch (error) {
      console.error("Error updating product:", error);
      setError(error.message || "Failed to update product");
    } finally {
      setLoading(false);
    }
  }

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-gray-800">
          Edit Product
        </h1>
        <p className="text-gray-500 mt-1">Update product information</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center space-x-2">
            <FiAlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Image Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <ImageUpload
            onImageUploaded={handleImageUploaded}
            existingImage={formData.image_url}
            onImageRemove={handleImageRemove}
          />
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiPackage className="h-5 w-5 text-indigo-600" />
            <span>Basic Information</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FiPackage className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-24 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                  placeholder="Product name"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price (GH₵) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 font-semibold pointer-events-none">
                    GH₵
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full pl-28 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stock Quantity
                </label>
                <div className="relative">
                  <FiPackage className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                  <input
                    type="number"
                    min="0"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    className="w-full pl-24 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Description</h2>
          <textarea
            name="description"
            rows="6"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
            placeholder="Product description..."
            required
          />
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1  items-center space-x-1">
                <FiTag className="h-4 w-4" />
                <span>Category</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="select-kit"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <FiSave className="h-5 w-5" />
                <span>Save Changes</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors"
          >
            <FiX className="h-5 w-5 mr-2 inline" />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
