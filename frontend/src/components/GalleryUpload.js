import { useState } from "react";
import { apiRequest } from "../utils/api";
import { imageUrl } from "../utils/formatters";
import FilePicker from "./FilePicker";

const MAX_IMAGES = 6;

// Upload several extra event images (shown in the landing page "Gallery" section)
const GalleryUpload = ({ label, images, onChange }) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const handleFilesChange = async (e) => {
        const files = Array.from(e.target.files).slice(0, MAX_IMAGES - images.length);
        e.target.value = "";
        if (files.length === 0) return;

        setError("");
        setUploading(true);

        try {
            const uploaded = [];
            for (const file of files) {
                if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
                    throw new Error("Each file must be an image smaller than 2 MB.");
                }
                const formData = new FormData();
                formData.append("image", file);
                const data = await apiRequest("/api/uploads", { method: "POST", body: formData, isFormData: true });
                uploaded.push(data.url);
            }
            onChange([...images, ...uploaded]);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="mb-4">
            <p className="block text-sm font-medium mb-1">
                {label} <span className="text-gray-500 font-normal">(up to {MAX_IMAGES})</span>
            </p>

            {images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2">
                    {images.map((url, index) => (
                        <div key={url} className="relative">
                            <img src={imageUrl(url)} alt={`Event image ${index + 1}`} className="h-20 w-full object-cover rounded-lg border border-gray-200" />
                            <button
                                type="button"
                                aria-label={`Remove image ${index + 1}`}
                                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white text-xs cursor-pointer"
                                onClick={() => onChange(images.filter((item) => item !== url))}
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {images.length < MAX_IMAGES && (
                <FilePicker
                    label={label}
                    buttonText="Add images"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    onChange={handleFilesChange}
                    fileName={uploading ? "Uploading..." : `${images.length} of ${MAX_IMAGES} added`}
                />
            )}
            {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
        </div>
    );
};

export default GalleryUpload;
