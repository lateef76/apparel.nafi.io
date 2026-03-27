// src/pages/admin/Settings.tsx
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FiSave, FiSettings, FiAlertCircle, FiX, FiPlus } from "react-icons/fi";

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    storeName: "Sardius Couture",
    supportEmail: "contact@sardiuscouture.com",
    supportPhone: "+233 (0) 558 737 382",
    address: "Osu, Accra, Ghana",
    whatsappNumber: "+447951557569",
    instagramUrl: "https://instagram.com/sardius_couture",
    facebookUrl: "https://facebook.com/sardius_couture",
    twitterUrl: "https://twitter.com/sardius_couture",
    youtubeUrl: "https://youtube.com/sardius_couture",
    storeHours: "Mon - Sat: 9 AM - 8 PM\nSunday: Closed",
    exchangePolicy: "Hassle-free exchanges within 24 hours.",
    footerDescription: "Discover the perfect blend of modern fashion and timeless elegance.",
    logoUrl: "",
    currency: "GH₵",
    taxRate: "0",
    freeShippingThreshold: "0",
    orderUpdatesEmail: true,
    marketingEmail: true,
    productCategories: ["shoes", "bags", "shirt", "other"],
  });
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const docRef = doc(db, "store_settings", "default");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setForm((prev) => ({ ...prev, ...(docSnap.data() as any) }));
        }
      } catch (error) {
        console.error("Error loading settings:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !form.productCategories.includes(newCategory.trim().toLowerCase())) {
      setForm((prev) => ({
        ...prev,
        productCategories: [...prev.productCategories, newCategory.trim().toLowerCase()],
      }));
      setNewCategory("");
    }
  };

  const handleRemoveCategory = (categoryToRemove: string) => {
    setForm((prev) => ({
      ...prev,
      productCategories: prev.productCategories.filter((c) => c !== categoryToRemove),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const docRef = doc(db, "store_settings", "default");
      await setDoc(docRef, form, { merge: true });
      setMessage("Settings saved successfully.");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
      setMessage("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-800">
          Settings
        </h1>
        <p className="text-sm text-gray-500">
          Manage store preferences, emails, and shipping rules.
        </p>
      </div>

      {message && (
        <div className="bg-primary-50 border border-primary-100 text-primary-700 px-4 py-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border p-8 text-center">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-600">Store Name</label>
              <input
                name="storeName"
                value={form.storeName}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Support Email</label>
              <input
                name="supportEmail"
                value={form.supportEmail}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Support Phone</label>
              <input
                name="supportPhone"
                value={form.supportPhone}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">WhatsApp (intl format)</label>
              <input
                name="whatsappNumber"
                value={form.whatsappNumber}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Instagram URL</label>
              <input
                name="instagramUrl"
                value={form.instagramUrl}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Facebook URL</label>
              <input
                name="facebookUrl"
                value={form.facebookUrl}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Twitter URL</label>
              <input
                name="twitterUrl"
                value={form.twitterUrl}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-gray-600">Footer Description</label>
              <textarea
                name="footerDescription"
                value={form.footerDescription}
                onChange={(e: any) => setForm(f => ({ ...f, footerDescription: e.target.value }))}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={2}
              />
            </div>
          </div>

          <div className="border-t pt-4 space-y-3">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                name="orderUpdatesEmail"
                checked={form.orderUpdatesEmail}
                onChange={handleChange}
                className="w-4 h-4 accent-primary-600 rounded focus:ring-2 focus:ring-primary-500"
              />
              Send order update emails
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                name="marketingEmail"
                checked={form.marketingEmail}
                onChange={handleChange}
                className="w-4 h-4 accent-primary-600 rounded focus:ring-2 focus:ring-primary-500"
              />
              Send marketing emails
            </label>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Product Categories</h3>
            <p className="text-sm text-gray-500 mb-4">Manage the list of available categories when creating or editing products.</p>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCategory())}
                placeholder="e.g. accessories"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm transition-colors font-medium"
              >
                <FiPlus className="h-4 w-4" />
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {form.productCategories.map((category) => (
                <div key={category} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-sm font-medium border border-primary-100">
                  {category}
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(category)}
                    className="p-0.5 hover:bg-primary-200 rounded-full transition-colors"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {form.productCategories.length === 0 && (
                <p className="text-sm text-gray-400 italic">No categories added yet.</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <FiAlertCircle /> Changes apply to future orders only.
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-60"
            >
              <FiSave className="h-4 w-4" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 flex items-center gap-3">
        <FiSettings className="h-5 w-5 text-primary-600" />
        <p className="text-sm text-gray-700">
          Need advanced configurations? We can add integrations for payments and
          shipping providers.
        </p>
      </div>
    </div>
  );
}
