import InputField from "./InputField";

const INPUT_TYPES = { text: "text", email: "email", phone: "tel", number: "number", date: "date" };

// Draws ONE question of the registration form, based on its type
const FieldInput = ({ field, value, onChange, error, disabled }) => {
    const name = `field-${field.id}`;
    const label = field.label + (field.required ? " *" : "");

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
