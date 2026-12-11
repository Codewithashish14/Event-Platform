import { useState } from "react";
import { apiRequest } from "../utils/api";
import { imageUrl } from "../utils/formatters";
import FilePicker from "./FilePicker";

// Choose an image -> upload it to the server -> give the saved address back through onChange
const ImageUpload = ({ label, value, onChange }) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
        if (file.size > 2 * 1024 * 1024) return setError("Image must be smaller than 2 MB.");

        setError("");
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("image", file);
            const data = await apiRequest("/api/uploads", { method: "POST", body: formData, isFormData: true });
            onChange(data.url);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
            e.target.value = ""; // allows choosing the same file again
        }
    };

    return (
        <div className="mb-4">
            <p className="block text-sm font-medium mb-1">{label}</p>

            {value && (
                <div className="mb-2">
                    <img src={imageUrl(value)} alt={label} className="h-24 rounded-lg border border-gray-200 object-cover" />
                    <button type="button" className="text-sm text-red-600 mt-1 cursor-pointer" onClick={() => onChange("")}>
                        Remove image
                    </button>
                </div>
            )}

            <FilePicker
                label={label}
                buttonText={value ? "Change image" : "Choose image"}
                accept="image/*"
                disabled={uploading}
                onChange={handleFileChange}
                fileName={uploading ? "Uploading..." : value ? "Image uploaded" : ""}
            />
            {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
        </div>
    );
};

export default ImageUpload;
