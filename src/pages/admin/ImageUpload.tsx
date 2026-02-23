// src/components/admin/ImageUpload.jsx
import { useState } from "react";
import { FiUpload, FiX, FiImage } from "react-icons/fi";

export default function ImageUpload({
  onImageUploaded,
  existingImage,
  onImageRemove,
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(existingImage || null);
  const [error, setError] = useState("");

  async function uploadImage(file) {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    try {
      setUploading(true);
      setError("");

      // Get Cloudinary credentials from env
      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        throw new Error("Cloudinary credentials not configured");
      }

      // Create FormData for Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      formData.append("folder", "nafis_products"); // Organize in folder

      // Upload to Cloudinary
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error("Failed to upload to Cloudinary");
      }

      const data = await response.json();
      const imageUrl = data.secure_url;

      setPreview(imageUrl);
      onImageUploaded(imageUrl);
    } catch (error) {
      console.error("Error uploading image:", error);
      setError("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      await uploadImage(file);
    }
  }

  async function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadImage(file);
    }
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  async function handleRemove() {
    if (preview && existingImage) {
      // Firebase Storage URLs can be complex, so we just remove the preview
      // In production, you might want to track file paths separately for deletion
      console.log("Removing image reference:", existingImage);
    }

    setPreview(null);
    onImageRemove?.();
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Product Images
      </label>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="Product preview"
            className="w-48 h-48 object-cover rounded-lg border-2 border-gray-200"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 transition-colors"
            title="Remove image"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors cursor-pointer bg-gray-50"
        >
          <input
            type="file"
            id="image-upload"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer flex flex-col items-center space-y-2"
          >
            {uploading ? (
              <>
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm text-gray-600">Uploading...</span>
              </>
            ) : (
              <>
                <FiUpload className="h-12 w-12 text-gray-400" />
                <FiImage className="h-8 w-8 text-gray-300 -mt-8 ml-8" />
                <span className="text-sm font-medium text-indigo-600">
                  Click to upload
                </span>
                <span className="text-xs text-gray-500">
                  or drag and drop (PNG, JPG, GIF up to 5MB)
                </span>
              </>
            )}
          </label>
        </div>
      )}
    </div>
  );
}
