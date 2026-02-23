// src/pages/admin/Settings.tsx
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FiSave, FiSettings, FiAlertCircle } from "react-icons/fi";

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    storeName: "Nafi's Apparel",
    supportEmail: "support@nafisapparel.me",
    supportPhone: "+233 (0) 123 456 789",
    address: "Accra, Ghana",
    currency: "GHS",
    taxRate: "0",
    freeShippingThreshold: "0",
    orderUpdatesEmail: true,
    marketingEmail: true,
  });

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
        <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 px-4 py-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border p-8 text-center">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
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
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Support Email</label>
              <input
                name="supportEmail"
                value={form.supportEmail}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Support Phone</label>
              <input
                name="supportPhone"
                value={form.supportPhone}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Currency</label>
              <input
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Tax Rate (%)</label>
              <input
                name="taxRate"
                value={form.taxRate}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">
                Free Shipping Threshold
              </label>
              <input
                name="freeShippingThreshold"
                value={form.freeShippingThreshold}
                onChange={handleChange}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
              />
              Send order update emails
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                name="marketingEmail"
                checked={form.marketingEmail}
                onChange={handleChange}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
              />
              Send marketing emails
            </label>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <FiAlertCircle /> Changes apply to future orders only.
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
            >
              <FiSave className="h-4 w-4" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center gap-3">
        <FiSettings className="h-5 w-5 text-indigo-600" />
        <p className="text-sm text-gray-700">
          Need advanced configurations? We can add integrations for payments and
          shipping providers.
        </p>
      </div>
    </div>
  );
}
