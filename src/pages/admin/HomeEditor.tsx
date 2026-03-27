// src/pages/admin/HomeEditor.jsx (simplified version)
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FiSave, FiPlus, FiTrash2, FiImage } from "react-icons/fi";

export default function HomeEditor() {
  const [settings, setSettings] = useState<any>({
    hero_images: [""],
    hero_title: "Where Style Meets Elegance",
    hero_subtitle: "Discover our carefully curated collection of timeless pieces.",
    hero_badge: "Sardius Couture - Est. 2024",
    story_title: "Crafted with Purpose",
    story_text: "At Sardius Couture, we believe that true style is found in simplicity.",
    story_secondary_text: "We're committed to sustainable practices and ethical sourcing.",
    featured_title: "Featured Collection",
    featured_subtitle: "Handpicked pieces that define elegance",
    stats: {
      customers: "500+",
      products_sold: "1000+",
      rating: "4.9★",
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const docRef = doc(db, "home_settings", "default");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings((prev: any) => ({ ...prev, ...docSnap.data() }));
        }
      } catch (err) {
        console.error("Error loading home settings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const saveSettings = async () => {
    setSaving(true);
    setSuccess("");
    try {
      const settingsRef = doc(db, "home_settings", "default");
      await setDoc(settingsRef, settings, { merge: true });
      setSuccess("Home settings saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Error saving settings:", err);
      setSuccess("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleAddImage = () => {
    setSettings((prev: any) => ({
      ...prev,
      hero_images: [...(prev.hero_images || []), ""]
    }));
  };

  const handleRemoveImage = (index: number) => {
    setSettings((prev: any) => ({
      ...prev,
      hero_images: prev.hero_images.filter((_: any, i: number) => i !== index)
    }));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...settings.hero_images];
    newImages[index] = value;
    setSettings({ ...settings, hero_images: newImages });
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading editor...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 border-l-4 border-primary-600 pl-4 py-1">
             Home Page Content
          </h1>
          <p className="text-gray-500 text-sm mt-1">Customize your website's landing page appearance.</p>
        </div>
        <button
          onClick={saveSettings}
          disabled={saving}
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-primary-100 font-bold transition-all transform active:scale-95 disabled:opacity-50 flex items-center"
        >
          <FiSave className="mr-2" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {success && (
        <div className={`p-4 rounded-xl mb-4 flex items-center gap-2 ${success.includes("Failed") ? "bg-red-50 text-red-700 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"}`}>
          <FiSave /> {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {/* Hero Section */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
              <FiImage />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Hero Section</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Badge Text</label>
              <input
                value={settings.hero_badge}
                onChange={(e) => setSettings({ ...settings, hero_badge: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                placeholder="e.g. Est. 2024"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Title (Use \n for new line)</label>
              <textarea
                value={settings.hero_title}
                onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all font-mono"
                rows={2}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Subtitle</label>
              <textarea
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                rows={3}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-gray-700 uppercase tracking-wider">Hero Background Images</label>
                <button 
                  onClick={handleAddImage}
                  className="text-xs text-primary-600 font-bold hover:text-primary-700 flex items-center gap-1"
                >
                  <FiPlus /> Add Image
                </button>
              </div>
              <div className="space-y-3">
                {settings.hero_images?.map((url: string, index: number) => (
                  <div key={index} className="flex gap-2">
                     <div className="relative flex-1">
                        <FiImage className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          value={url}
                          onChange={(e) => handleImageChange(index, e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm"
                          placeholder="Image URL"
                        />
                     </div>
                     <button 
                       onClick={() => handleRemoveImage(index)}
                       className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                       disabled={settings.hero_images.length <= 1}
                     >
                       <FiTrash2 />
                     </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Heritage Stats */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
              <FiPlus />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Heritage Stats</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Customers</label>
              <input
                value={settings.stats?.customers}
                onChange={(e) => setSettings({ 
                  ...settings, 
                  stats: { ...settings.stats, customers: e.target.value } 
                })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none"
                placeholder="e.g. 500+"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Products Sold</label>
              <input
                value={settings.stats?.products_sold}
                onChange={(e) => setSettings({ 
                  ...settings, 
                  stats: { ...settings.stats, products_sold: e.target.value } 
                })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none"
                placeholder="e.g. 1000+"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Rating</label>
              <input
                value={settings.stats?.rating}
                onChange={(e) => setSettings({ 
                  ...settings, 
                  stats: { ...settings.stats, rating: e.target.value } 
                })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none"
                placeholder="e.g. 4.9★"
              />
            </div>
          </div>
        </section>

        {/* Brand Story Section */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600 text-lg font-black font-serif italic">
              Hb
            </div>
            <h2 className="text-xl font-bold text-gray-800">Brand Story Section</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Story Title</label>
              <input
                value={settings.story_title}
                onChange={(e) => setSettings({ ...settings, story_title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Primary Text</label>
              <textarea
                value={settings.story_text}
                onChange={(e) => setSettings({ ...settings, story_text: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Secondary Text</label>
              <textarea
                value={settings.story_secondary_text}
                onChange={(e) => setSettings({ ...settings, story_secondary_text: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Featured Section */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
              <FiPlus />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Shop Highlights</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white">
            <div className="bg-primary-900/5 p-4 rounded-xl border border-primary-100">
              <label className="block text-xs font-bold text-primary-700 uppercase tracking-widest mb-1">Featured Title</label>
              <input
                value={settings.featured_title}
                onChange={(e) => setSettings({ ...settings, featured_title: e.target.value })}
                className="w-full bg-white px-3 py-2 border border-gray-200 rounded-lg outline-none text-gray-800"
              />
            </div>
            <div className="bg-primary-900/5 p-4 rounded-xl border border-primary-100">
              <label className="block text-xs font-bold text-primary-700 uppercase tracking-widest mb-1">Featured Subtitle</label>
              <input
                value={settings.featured_subtitle}
                onChange={(e) => setSettings({ ...settings, featured_subtitle: e.target.value })}
                className="w-full bg-white px-3 py-2 border border-gray-200 rounded-lg outline-none text-gray-800"
              />
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={saveSettings}
          disabled={saving}
          className="bg-primary-600 hover:bg-primary-700 text-white px-10 py-4 rounded-2xl shadow-xl shadow-primary-200 font-black text-lg transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center gap-3"
        >
          <FiSave className="text-2xl" />
          {saving ? "Saving Changes..." : "Publish Content Updates"}
        </button>
      </div>
    </div>
  );
}
