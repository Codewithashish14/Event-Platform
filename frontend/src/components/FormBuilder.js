import { useState } from "react";
import { useOutletContext } from "react-router";
import { apiRequest } from "../utils/api";
import { CHOICE_TYPES, FIELD_PRESETS, FIELD_TYPES } from "../utils/constants";
import useDragReorder from "../utils/useDragReorder";
import InputField from "./InputField";
import Icon from "./Icon";
import Button from "./Button";
import Alert from "./Alert";

const EMPTY_RULES = { minLength: "", maxLength: "", min: "", max: "" };

// Options are typed one per line, so inside the editor we keep them as one text
const toEditorField = (field) => ({
    label: field.label,
    type: field.type,
    required: field.required,
    systemKey: field.systemKey || null,
    optionsText: (field.options || []).join("\n"),
    validation: { ...EMPTY_RULES, ...field.validation },
});

const toServerField = (field) => ({
    label: field.label,
    type: field.type,
    required: field.required,
    systemKey: field.systemKey,
    options: CHOICE_TYPES.includes(field.type) ? field.optionsText.split("\n") : [],
    validation: field.validation,
});

// "Registration Form" tab - choose what to ask participants
const FormBuilder = () => {
    const { event, reloadEvent } = useOutletContext();
    const [fields, setFields] = useState(event.formFields.map(toEditorField));
    const [presetToAdd, setPresetToAdd] = useState("");
    const [message, setMessage] = useState({ type: "", text: "" });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    // Full Name and Email are needed for search and confirmation emails, so they stay
    const isLocked = (field) => field.systemKey === "fullName" || field.systemKey === "email";

    const { getHandleProps, getDropProps, draggingIndex } = useDragReorder(fields, setFields);

    const updateRule = (index, name, value) => {
        setFields(fields.map((field, i) => (i === index ? { ...field, validation: { ...field.validation, [name]: value } } : field)));
    };

    const updateField = (index, changes) => {
        setFields(fields.map((field, i) => (i === index ? { ...field, ...changes } : field)));
    };

    const moveField = (index, direction) => {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= fields.length) return;

        const copy = [...fields];
        [copy[index], copy[newIndex]] = [copy[newIndex], copy[index]];
        setFields(copy);
    };

    const removeField = (index) => setFields(fields.filter((field, i) => i !== index));

    const addField = () => {
        const preset = FIELD_PRESETS.find((item) => item.label === presetToAdd);
        const newField = preset
            ? { label: preset.label, type: preset.type, required: false, systemKey: null, optionsText: (preset.options || []).join("\n"), validation: { ...EMPTY_RULES } }
            : { label: "", type: "text", required: false, systemKey: null, optionsText: "", validation: { ...EMPTY_RULES } };

        setFields([...fields, newField]);
        setPresetToAdd("");
    };

    const handleSave = async () => {
        setMessage({ type: "", text: "" });
        setErrors({});

        // Quick check before calling the server
        const clientErrors = {};
        fields.forEach((field, index) => {
            if (!field.label.trim()) clientErrors[`field-${index}`] = "Every field needs a label.";
            else if (CHOICE_TYPES.includes(field.type) && !field.optionsText.trim()) {
                clientErrors[`field-${index}`] = "Add at least one option (one per line).";
            }
        });
        if (Object.keys(clientErrors).length > 0) return setErrors(clientErrors);

        setSaving(true);
        try {
            await apiRequest(`/api/events/${event.id}/form-fields`, {
                method: "PUT",
                body: { fields: fields.map(toServerField) },
            });
            setMessage({ type: "success", text: "Registration form saved." });
            reloadEvent();
        } catch (err) {
            setErrors(err.errors);
            setMessage({ type: "error", text: err.errors?.fields || err.message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl">
            <div className="sticky top-0 z-20 py-3 mb-4 flex flex-wrap items-center justify-between gap-2 bg-gray-50/95 backdrop-blur border-b border-gray-200">
                <p className="text-sm text-gray-500">This form appears on your public page. Full Name and Email are always required.</p>
                <Button onClick={handleSave} disabled={saving}>
                    {saving ? "Saving..." : "Save form"}
                </Button>
            </div>

            <Alert type={message.type || "info"}>{message.text}</Alert>

            {fields.map((field, index) => (
                <div
                    key={index}
                    {...getDropProps(index)}
                    className={`bg-white border rounded-lg p-4 mb-3 ${draggingIndex === index ? "opacity-50 border-indigo-400" : "border-gray-200"}`}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Question" name={`label-${index}`} value={field.label} onChange={(e) => updateField(index, { label: e.target.value })} error={errors[`field-${index}`]} />
                        <InputField label="Answer type" name={`type-${index}`} as="select" value={field.type} disabled={Boolean(field.systemKey)} onChange={(e) => updateField(index, { type: e.target.value })}>
                            {FIELD_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </InputField>
                    </div>

                    {(field.type === "text" || field.type === "textarea") && (
                        <details className="mb-3" open={Boolean(field.validation.minLength || field.validation.maxLength)}>
                            <summary className="text-sm text-indigo-600 cursor-pointer mb-2">Length rules (optional)</summary>
                            <div className="grid grid-cols-2 gap-4">
                            <InputField label="Minimum length (optional)" name={`minLength-${index}`} type="number" min="0" value={field.validation.minLength} onChange={(e) => updateRule(index, "minLength", e.target.value)} />
                            <InputField label="Maximum length (optional)" name={`maxLength-${index}`} type="number" min="0" value={field.validation.maxLength} onChange={(e) => updateRule(index, "maxLength", e.target.value)} />
                            </div>
                        </details>
                    )}
                    {field.type === "number" && (
                        <details className="mb-3" open={field.validation.min !== "" || field.validation.max !== ""}>
                            <summary className="text-sm text-indigo-600 cursor-pointer mb-2">Number rules (optional)</summary>
                            <div className="grid grid-cols-2 gap-4">
                            <InputField label="Smallest allowed number (optional)" name={`min-${index}`} type="number" value={field.validation.min} onChange={(e) => updateRule(index, "min", e.target.value)} />
                            <InputField label="Largest allowed number (optional)" name={`max-${index}`} type="number" value={field.validation.max} onChange={(e) => updateRule(index, "max", e.target.value)} />
                            </div>
                        </details>
                    )}

                    {CHOICE_TYPES.includes(field.type) && (
                        <InputField label="Options (one per line)" name={`options-${index}`} as="textarea" rows={3} value={field.optionsText} onChange={(e) => updateField(index, { optionsText: e.target.value })} />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-3">
                        <span
                            {...getHandleProps(index)}
                            role="button"
                            aria-label={`Drag ${field.label || "field"}`}
                            title="Drag to reorder"
                            className="cursor-grab p-1 rounded bg-gray-100 text-gray-600"
                        >
                            <Icon name="drag" className="w-4 h-4" />
                        </span>
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={field.required}
                                disabled={isLocked(field)}
                                onChange={(e) => updateField(index, { required: e.target.checked })}
                            />
                            Required
                        </label>
                        </span>
                        <div className="flex gap-1">
                            <Button variant="secondary" aria-label={`Move ${field.label} up`} disabled={index === 0} onClick={() => moveField(index, -1)}>
                                &uarr;
                            </Button>
                            <Button variant="secondary" aria-label={`Move ${field.label} down`} disabled={index === fields.length - 1} onClick={() => moveField(index, 1)}>
                                &darr;
                            </Button>
                            <Button variant="danger" disabled={isLocked(field)} onClick={() => removeField(index)}>
                                Remove
                            </Button>
                        </div>
                    </div>
                </div>
            ))}

            <div className="flex flex-wrap gap-2 items-center my-4">
                <select
                    aria-label="Field to add"
                    value={presetToAdd}
                    onChange={(e) => setPresetToAdd(e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white"
                >
                    <option value="">Custom field</option>
                    {FIELD_PRESETS.map((preset) => (
                        <option key={preset.label} value={preset.label}>
                            {preset.label}
                        </option>
                    ))}
                </select>
                <Button variant="secondary" onClick={addField}>
                    + Add field
                </Button>
            </div>

        </div>
    );
};

export default FormBuilder;
