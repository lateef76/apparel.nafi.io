// src/components/admin/ImageUpload.jsx
import { useState } from "react";
import { FiUploadCloud, FiX } from "react-icons/fi";

export default function ImageUpload({
  onImageUploaded,
  existingImages = [],
  onImageRemove,
}: {
  onImageUploaded: (url: string) => void;
  existingImages?: string[];
  onImageRemove: (index: number) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadImage(file: File) {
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
        const errorData = await response.json().catch(() => null);
        console.error("Cloudinary upload error:", response.status, errorData);
        console.error("Cloud name used:", cloudName);
        console.error("Upload preset used:", uploadPreset);
        throw new Error(
          errorData?.error?.message || "Failed to upload to Cloudinary"
        );
      }

      const data = await response.json();
      const imageUrl = data.secure_url;

      onImageUploaded(imageUrl);
    } catch (error: unknown) {
      console.error("Error uploading image:", error);
      setError("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      await uploadImage(file);
    }
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadImage(file);
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleRemove(index: number) {
    onImageRemove(index);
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

      <div className="flex flex-wrap gap-4">
        {existingImages.map((img, index) => (
          <div key={index} className="relative inline-block">
            <img
              src={img}
              alt={`Product preview ${index + 1}`}
              className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200 shadow-sm"
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1.5 hover:bg-red-700 transition-colors shadow-md z-10"
              title="Remove image"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>
        ))}

        {existingImages.length < 5 && (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-primary-500 transition-colors cursor-pointer bg-gray-50 flex-shrink-0"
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
              className="cursor-pointer w-full h-full flex flex-col items-center justify-center space-y-1 p-2 text-center"
            >
              {uploading ? (
                <>
                  <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-[10px] text-gray-600">Uploading...</span>
                </>
              ) : (
                <>
                  <FiUploadCloud className="h-6 w-6 text-gray-400" />
                  <span className="text-xs font-medium text-primary-600 mt-1">
                    Add Image
                  </span>
                </>
              )}
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
