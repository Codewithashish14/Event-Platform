import { useState } from "react";
import { apiRequest } from "../utils/api";
import InputField from "./InputField";
import FilePicker from "./FilePicker";

const INPUT_TYPES = { text: "text", email: "email", phone: "tel", number: "number", date: "date" };

const FileInput = ({ field, label, value, onChange, error, disabled }) => {
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) return setUploadError("File must be smaller than 2 MB.");

        setUploadError("");
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            const data = await apiRequest("/api/public/uploads", { method: "POST", body: formData, isFormData: true });
            onChange(data.url);
        } catch (err) {
            setUploadError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="mb-4">
            <p className="block text-sm font-medium mb-1">{label}</p>
            <FilePicker
                label={label}
                buttonText={value ? "Change file" : "Choose file"}
                accept="image/*,application/pdf"
                disabled={disabled || uploading}
                onChange={handleFileChange}
                fileName={uploading ? "Uploading..." : ""}
            />
            {value && !uploading && <p className="text-sm text-green-700 mt-1">File uploaded.</p>}
            {(uploadError || error) && <p className="text-red-600 text-sm mt-1">{uploadError || error}</p>}
            <p className="text-xs opacity-60 mt-1">Image or PDF, up to 2 MB.</p>
        </div>
    );
};

// Draws ONE question of the registration form, based on its type
const FieldInput = ({ field, value, onChange, error, disabled }) => {
    const name = `field-${field.id}`;
    const label = field.label + (field.required ? " *" : "");

    // File upload: the file is uploaded right away, and the answer is its saved address
    if (field.type === "file") {
        return <FileInput field={field} label={label} value={value} onChange={onChange} error={error} disabled={disabled} />;
    }

    // Checkboxes: value is an array like ["AI", "Web"]
    if (field.type === "checkbox") {
        const chosen = value || [];
        const toggle = (option) =>
            onChange(chosen.includes(option) ? chosen.filter((item) => item !== option) : [...chosen, option]);

        return (
            <fieldset className="mb-4" disabled={disabled}>
                <legend className="block text-sm font-medium mb-1">{label}</legend>
                {field.options.map((option) => (
                    <label key={option} className="flex items-center gap-2 text-sm mb-1">
                        <input type="checkbox" checked={chosen.includes(option)} onChange={() => toggle(option)} />
                        {option}
                    </label>
                ))}
                {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
            </fieldset>
        );
    }

    if (field.type === "radio") {
        return (
            <fieldset className="mb-4" disabled={disabled}>
                <legend className="block text-sm font-medium mb-1">{label}</legend>
                {field.options.map((option) => (
                    <label key={option} className="flex items-center gap-2 text-sm mb-1">
                        <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
                        {option}
                    </label>
                ))}
                {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
            </fieldset>
        );
    }

    if (field.type === "dropdown") {
        return (
            <InputField label={label} name={name} as="select" value={value || ""} onChange={(e) => onChange(e.target.value)} error={error} disabled={disabled}>
                <option value="">Select...</option>
                {field.options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </InputField>
        );
    }

    if (field.type === "textarea") {
        return <InputField label={label} name={name} as="textarea" rows={3} value={value || ""} onChange={(e) => onChange(e.target.value)} error={error} disabled={disabled} />;
    }

    return <InputField label={label} name={name} type={INPUT_TYPES[field.type] || "text"} value={value || ""} onChange={(e) => onChange(e.target.value)} error={error} disabled={disabled} />;
};

export default FieldInput;
