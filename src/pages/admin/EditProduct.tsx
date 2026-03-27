// src/pages/admin/EditProduct.jsx
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ImageUpload from "./ImageUpload";
import { FiSave, FiX, FiPackage, FiTag, FiAlertCircle, FiStar, FiList } from "react-icons/fi";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState<any>({
    name: "",
    old_price: "",
    new_price: "",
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
    async function fetchSettingsCategories() {
      try {
        const settingsRef = doc(db, "store_settings", "default");
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists() && settingsSnap.data().productCategories) {
          setCategories(settingsSnap.data().productCategories);
        }
      } catch (e) {
        console.error("Error loading categories", e);
      }
    }
    fetchSettingsCategories();
  }, []);

  // Variant management
  function addVariant() {
    setVariants((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        size: "",
        color: "",
        price: formData.price || 0,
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

  const fetchProduct = useCallback(async () => {
    try {
      const docRef = doc(db, "products", id as string);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error("Product not found");
      }

      const data = docSnap.data();
      setFormData({
        name: data.name || "",
        old_price: data.old_price?.toString() || "",
        new_price: (data.new_price ?? data.price)?.toString() || "",
        description: data.description || "",
        category: data.category || "",
        stock: data.stock?.toString() || "",
        image_url: data.image_url || "",
        image_urls: data.image_urls || (data.image_url ? [data.image_url] : []),
        isFeatured: data.isFeatured || false,
      });
      setVariants(data.variants || []);
      setSizesInput(data.sizes?.join(", ") || "");
      setColorsInput(data.colors?.join(", ") || "");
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
      image_url: prev.image_url || url, // legacy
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!id) return;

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
      setError("Price must be a valid number greater than 0");
      setLoading(false);
      return;
    }

    const stockValue = formData.stock === "" ? 0 : parseInt(formData.stock);
    if (isNaN(stockValue) || stockValue < 0) {
      setError("Stock must be a valid number (0 or more)");
      setLoading(false);
      return;
    }

    // Validate variants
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

    try {
      const processedSizes = sizesInput.split(",").map(s => s.trim()).filter(Boolean);
      const processedColors = colorsInput.split(",").map(c => c.trim()).filter(Boolean);

      const productRef = doc(db, "products", id as string);
      await updateDoc(productRef, {
        name: formData.name.trim(),
        new_price: newPriceValue,
        price: newPriceValue,
        old_price: formData.old_price ? parseFloat(formData.old_price) : null,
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
        updated_at: new Date().toISOString(),
      });

      navigate("/admin/products");
    } catch (error: any) {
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
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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

        {/* Category First */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 items-center space-x-1">
                <FiTag className="h-4 w-4 inline" />
                <span className="ml-1">Category</span> <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="select-kit"
                required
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

        {/* Image Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <ImageUpload
            onImageUploaded={handleImageUploaded}
            existingImages={formData.image_urls}
            onImageRemove={handleImageRemove}
          />
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiPackage className="h-5 w-5 text-primary-600" />
            <span>Basic Information</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder=""
                  required
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Original Price (GH₵)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="old_price"
                  value={formData.old_price}
                  onChange={handleChange}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder=""
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Price (GH₵) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="new_price"
                  value={formData.new_price}
                  onChange={handleChange}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder=""
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sizes (Comma separated)
                </label>
                <input
                  type="text"
                  value={sizesInput}
                  onChange={(e) => setSizesInput(e.target.value)}
                  className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
                  placeholder="e.g. S, M, L, XL, 42, 44"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Colors (Comma separated)
                </label>
                <input
                  type="text"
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

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <FiList className="h-5 w-5 text-primary-600" />
            <span>Description</span>
          </h2>
          <textarea
            name="description"
            rows={6}
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all bg-white"
            placeholder="Product description..."
            required
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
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
