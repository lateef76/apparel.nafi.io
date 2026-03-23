// src/pages/admin/HomeEditor.jsx (simplified version)
import { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FiSave } from "react-icons/fi";

export default function HomeEditor() {
  const [settings, setSettings] = useState<any>({
    hero_title: "Where Style Meets\nSimplicity",
    hero_subtitle:
      "Discover our carefully curated collection of timeless pieces designed for the modern individual.",
    hero_image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600",
    story_title: "Crafted with Purpose",
    story_text:
      "At Treasure Ghana, we believe that true style is found in simplicity. Each piece is thoughtfully designed to become a cherished part of your wardrobe, transcending seasons and trends.",
    featured_title: "Featured Collection",
    featured_subtitle: "Handpicked pieces that define elegance",
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const saveSettings = async () => {
    setSaving(true);
    // Save to your database
    try {
      const settingsRef = doc(db, "home_settings", "default");
      await setDoc(settingsRef, settings, { merge: true });
      setSuccess("Settings saved!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Error saving settings:", err);
      setSuccess("Failed to save settings");
    }
    setSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-serif mb-6">Home Page Editor</h1>

      {success && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
          {success}
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Hero Section</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <textarea
                value={settings.hero_title}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setSettings({ ...settings, hero_title: e.target.value })
                }
                className="w-full p-2 border rounded"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subtitle</label>
              <textarea
                value={settings.hero_subtitle}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setSettings({ ...settings, hero_subtitle: e.target.value })
                }
                className="w-full p-2 border rounded"
                rows={2}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Story Section</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                value={settings.story_title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSettings({ ...settings, story_title: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Text</label>
              <textarea
                value={settings.story_text}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setSettings({ ...settings, story_text: e.target.value })
                }
                className="w-full p-2 border rounded"
                rows={4}
              />
            </div>
          </div>
        </div>

        <button
          onClick={saveSettings}
          disabled={saving}
          className="600 text-white px-6 py-3 rounded-lg hover:700 disabled:opacity-50 flex items-center"
        >
          <FiSave className="mr-2" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
