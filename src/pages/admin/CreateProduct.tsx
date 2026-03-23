// src/pages/admin/CreateProduct.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, getDoc, doc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ImageUpload from "./ImageUpload";
import {
  FiSave,
  FiX,
  FiPackage,
  FiTag,
  FiAlertCircle,
  FiList,
  FiStar,
} from "react-icons/fi";

export default function CreateProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState<any>({
    name: "",
    old_price: "",
    new_price: "",
    discount: "",
    description: "",
    category: "",
    stock: "",
    image_url: "",
    image_urls: [] as string[],
    isFeatured: false,
  });

  const [variants, setVariants] = useState<any[]>([]);
  const [sizesInput, setSizesInput] = useState("");
  const [colorsInput, setColorsInput] = useState("");

  const [categories, setCategories] = useState<string[]>([
    "shoes",
    "bags",
    "shirt",
    "other",
  ]);

  useEffect(() => {
    async function fetchFormConfig() {
      try {
        const docRef = doc(db, "store_settings", "default");
        const snap = await getDoc(docRef);
        if (snap.exists() && snap.data().productCategories) {
          setCategories(snap.data().productCategories);
        }
      } catch (e) {
        console.error("Error loading categories:", e);
      }
    }
    fetchFormConfig();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const target = e.target as HTMLInputElement;
    const value = target.type === 'checkbox' ? target.checked : target.value;
    setFormData((prev: any) => ({
      ...prev,
      [target.name]: value,
    }));
  }

  function handleImageUploaded(url: string) {
    setFormData((prev: any) => ({ 
      ...prev, 
      image_urls: [...(prev.image_urls || []), url],
      image_url: prev.image_url || url, // legacy fallback for backward compatibility
    }));
  }

  function handleImageRemove(index: number) {
    setFormData((prev: any) => {
      const newUrls = [...(prev.image_urls || [])];
      newUrls.splice(index, 1);
      return { 
        ...prev, 
        image_urls: newUrls,
        image_url: newUrls[0] || "",
      };
    });
  }

  // Variant management
  function addVariant() {
    setVariants((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        size: "",
        color: "",
        price: formData.new_price || 0,
        stock: formData.stock || 0,
      },
    ]);
  }

  function removeVariant(id: string) {
    setVariants((prev) => prev.filter((v) => v.id !== id));
  }

  function handleVariantChange(id: string, field: string, value: any) {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (!formData.name?.trim()) {
      setError("Product name is required");
      setLoading(false);
      return;
    }

    if (!formData.category) {
      setError("Please select a category");
      setLoading(false);
      return;
    }

    if (!formData.image_urls || formData.image_urls.length === 0) {
      setError("Please upload at least one product image");
      setLoading(false);
      return;
    }

    if (!formData.description?.trim()) {
      setError("Product description is required");
      setLoading(false);
      return;
    }

    const newPriceValue = parseFloat(formData.new_price);
    if (isNaN(newPriceValue) || newPriceValue <= 0) {
      setError("Current price must be a valid number greater than 0");
      setLoading(false);
      return;
    }

    const oldPriceValue = formData.old_price
      ? parseFloat(formData.old_price)
      : null;
      
    if (oldPriceValue !== null) {
      if (isNaN(oldPriceValue) || oldPriceValue <= 0) {
        setError("Original price must be a valid number greater than 0");
        setLoading(false);
        return;
      }
      if (oldPriceValue <= newPriceValue) {
        setError("Original price should be higher than the current (discounted) price");
        setLoading(false);
        return;
      }
    }

    const discountValue = formData.discount
      ? parseFloat(formData.discount)
      : null;

    if (
      discountValue !== null &&
      (isNaN(discountValue) || discountValue < 0 || discountValue > 100)
    ) {
      setError("Please enter a valid discount percentage (0-100)");
      setLoading(false);
      return;
    }

    const stockValue = formData.stock === "" ? 0 : parseInt(formData.stock);
    if (isNaN(stockValue) || stockValue < 0) {
      setError("Stock must be a valid number (0 or more)");
      setLoading(false);
      return;
    }

    // Validate variants if any
    for (const v of variants) {
      if (isNaN(parseFloat(v.price)) || v.price <= 0) {
        setError(`Variant price must be greater than 0`);
        setLoading(false);
        return;
      }
      if (isNaN(parseInt(v.stock)) || v.stock < 0) {
        setError(`Variant stock must be 0 or more`);
        setLoading(false);
        return;
      }
    }
    
    const processedSizes = sizesInput.split(",").map(s => s.trim()).filter(Boolean);
    const processedColors = colorsInput.split(",").map(c => c.trim()).filter(Boolean);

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
        image_urls: formData.image_urls || [],
        sizes: processedSizes,
        colors: processedColors,
        variants: variants.map(v => ({
          ...v,
          price: parseFloat(v.price),
          stock: parseInt(v.stock)
        })),
        isFeatured: Boolean(formData.isFeatured),
        created_at: new Date().toISOString(),
      });

      // Success - redirect to products list
      navigate("/admin/products");
    } catch (err: any) {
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

        {/* Category First */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700 mb-1 items-center space-x-1"
              >
                <FiTag className="h-4 w-4 inline" />
                <span className="ml-1">Category</span> <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="select-kit"
                required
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

        {/* Image Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <ImageUpload
            onImageUploaded={handleImageUploaded}
            existingImages={formData.image_urls}
            onImageRemove={handleImageRemove}
          />
        </div>

        {/* Basic Info */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiPackage className="h-5 w-5 600" />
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
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder=""
                  required
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="old_price"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Original Price (GH₵)
                </label>
                  <input
                    type="number"
                    id="old_price"
                    name="old_price"
                    step="0.01"
                    min="0"
                    value={formData.old_price}
                    onChange={handleChange}
                    className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                    placeholder=""
                  />
              </div>

              <div>
                <label
                  htmlFor="new_price"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Current Price (GH₵) <span className="text-red-500">*</span>
                </label>
                  <input
                    type="number"
                    id="new_price"
                    name="new_price"
                    step="0.01"
                    min="0"
                    value={formData.new_price}
                    onChange={handleChange}
                    className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                    placeholder=""
                    required
                  />
              </div>

              <div>
                <label
                  htmlFor="discount"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Discount (%)
                </label>
                  <input
                    type="number"
                    id="discount"
                    name="discount"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.discount}
                    onChange={handleChange}
                    className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                    placeholder=""
                  />
              </div>
              <div>
                <label htmlFor="sizes" className="block text-sm font-medium text-gray-700 mb-2">
                  Sizes (Comma separated)
                </label>
                <input
                  type="text"
                  id="sizes"
                  value={sizesInput}
                  onChange={(e) => setSizesInput(e.target.value)}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder="e.g. S, M, L, XL, 42, 44"
                />
              </div>

              <div>
                <label htmlFor="colors" className="block text-sm font-medium text-gray-700 mb-2">
                  Colors (Comma separated)
                </label>
                <input
                  type="text"
                  id="colors"
                  value={colorsInput}
                  onChange={(e) => setColorsInput(e.target.value)}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder="e.g. Red, Blue, Black"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-4 border-t border-neutral-100 mt-4">
              <input
                type="checkbox"
                id="isFeatured"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="isFeatured" className="flex items-center text-sm font-medium text-gray-700 cursor-pointer">
                <FiStar className="h-4 w-4 text-primary-500 mr-2" />
                Feature on Homepage
              </label>
            </div>
          </div>
        </div>

        {/* Variants Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center space-x-2">
              <FiList className="h-5 w-5 text-primary-600" />
              <span>Product Variants (Size/Color Specific)</span>
            </h2>
            <button
              type="button"
              onClick={addVariant}
              className="text-sm bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg hover:bg-primary-100 transition-colors font-medium border border-primary-200"
            >
              + Add Variant
            </button>
          </div>

          <div className="space-y-3">
            {variants.length === 0 ? (
              <p className="text-sm text-gray-500 italic bg-gray-50 p-4 rounded-lg border border-dashed text-center">
                No variants added. The base price will apply to all selections.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-gray-600 border-b">
                      <th className="pb-2 font-medium">Size</th>
                      <th className="pb-2 font-medium">Color</th>
                      <th className="pb-2 font-medium">Price (₵)</th>
                      <th className="pb-2 font-medium">Stock</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {variants.map((variant) => (
                      <tr key={variant.id}>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            placeholder="M, L, etc"
                            value={variant.size}
                            onChange={(e) => handleVariantChange(variant.id, "size", e.target.value)}
                            className="w-full p-2 border rounded-lg focus:ring-1 focus:ring-primary-500 outline-none"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            placeholder="Red, Blue"
                            value={variant.color}
                            onChange={(e) => handleVariantChange(variant.id, "color", e.target.value)}
                            className="w-full p-2 border rounded-lg focus:ring-1 focus:ring-primary-500 outline-none"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            step="0.01"
                            value={variant.price}
                            onChange={(e) => handleVariantChange(variant.id, "price", e.target.value)}
                            className="w-24 p-2 border rounded-lg focus:ring-1 focus:ring-primary-500 outline-none"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            value={variant.stock}
                            onChange={(e) => handleVariantChange(variant.id, "stock", e.target.value)}
                            className="w-20 p-2 border rounded-lg focus:ring-1 focus:ring-primary-500 outline-none"
                          />
                        </td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            onClick={() => removeVariant(variant.id)}
                            className="text-red-500 hover:text-red-700 p-2"
                          >
                            <FiX className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiList className="h-5 w-5 text-gray-600" />
            <span>Description</span>
          </h2>
          <textarea
            id="description"
            name="description"
            rows={6}
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
            placeholder=""
            required
          />
        </div>

        {/* Form Actions */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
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
