// src/pages/admin/CreateProduct.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ImageUpload from "./ImageUpload";
import {
  FiSave,
  FiX,
  FiPackage,
  FiTag,
  FiAlertCircle,
  FiList,
} from "react-icons/fi";

export default function CreateProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    old_price: "",
    new_price: "",
    discount: "",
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

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

    // Validation
    if (!formData.name || !formData.new_price || !formData.description) {
      setError("Please fill in all required fields");
      setLoading(false);
      return;
    }

    const newPriceValue = parseFloat(formData.new_price);
    if (isNaN(newPriceValue) || newPriceValue <= 0) {
      setError("Please enter a valid new price");
      setLoading(false);
      return;
    }

    const oldPriceValue = formData.old_price
      ? parseFloat(formData.old_price)
      : null;
    const discountValue = formData.discount
      ? parseFloat(formData.discount)
      : null;

    if (oldPriceValue && isNaN(oldPriceValue)) {
      setError("Please enter a valid old price");
      setLoading(false);
      return;
    }

    if (
      discountValue &&
      (isNaN(discountValue) || discountValue < 0 || discountValue > 100)
    ) {
      setError("Please enter a valid discount percentage (0-100)");
      setLoading(false);
      return;
    }

    const stockValue = formData.stock ? parseInt(formData.stock) : 0;

    try {
      await addDoc(collection(db, "products"), {
        name: formData.name.trim(),
        old_price: oldPriceValue,
        new_price: newPriceValue,
        discount: discountValue,
        price: newPriceValue, // Keep for backward compatibility
        description: formData.description.trim(),
        category: formData.category || null,
        stock: stockValue,
        image_url: formData.image_url || null,
        created_at: new Date().toISOString(),
      });

      // Success - redirect to products list
      navigate("/admin/products");
    } catch (err) {
      console.error("Error creating product:", err);
      setError(err.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-gray-800">
          Create New Product
        </h1>
        <p className="text-gray-500 mt-1">Add a new product to your store</p>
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

        {/* Basic Info */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiPackage className="h-5 w-5 text-indigo-600" />
            <span>Basic Information</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Product Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FiPackage className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-24 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                  placeholder="e.g., Classic White T-Shirt"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="old_price"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Original Price (GH₵)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 font-semibold pointer-events-none">
                    GH₵
                  </span>
                  <input
                    type="number"
                    id="old_price"
                    name="old_price"
                    step="0.01"
                    min="0"
                    value={formData.old_price}
                    onChange={handleChange}
                    className="w-full pl-28 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new_price"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Current Price (GH₵) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 font-semibold pointer-events-none">
                    GH₵
                  </span>
                  <input
                    type="number"
                    id="new_price"
                    name="new_price"
                    step="0.01"
                    min="0"
                    value={formData.new_price}
                    onChange={handleChange}
                    className="w-full pl-28 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="discount"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Discount (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="discount"
                    name="discount"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.discount}
                    onChange={handleChange}
                    className="w-full px-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                    placeholder="0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-600 font-semibold pointer-events-none">
                    %
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="stock"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Stock Quantity
              </label>
              <div className="relative">
                <FiPackage className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600 h-5 w-5" />
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  min="0"
                  value={formData.stock}
                  onChange={handleChange}
                  className="w-full pl-24 pr-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiList className="h-5 w-5 text-indigo-600" />
            <span>Description</span>
          </h2>
          <textarea
            id="description"
            name="description"
            rows="6"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 md:py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-white hover:border-indigo-300 transition-all duration-200"
            placeholder="Write a detailed description of your product..."
            required
          />
        </div>

        {/* Category */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700 mb-1 items-center space-x-1"
              >
                <FiTag className="h-4 w-4" />
                <span>Category</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="select-kit"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <p className="text-xs text-gray-500">
                <FiList className="inline h-3 w-3 mr-1" />
                Categories help customers find your products
              </p>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <FiSave className="h-5 w-5" />
                <span>Create Product</span>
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
