const { cleanText, isEmpty } = require("./validators");

const FIELD_TYPES = ["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date"];
const CHOICE_TYPES = ["dropdown", "radio", "checkbox"];

// These three questions are always in the form, because we need them for search and email
const SYSTEM_FIELDS = {
    fullName: { label: "Full Name", type: "text", required: true },
    email: { label: "Email", type: "email", required: true },
    phone: { label: "Phone", type: "phone", required: false },
};

// The questions every new event starts with
const createDefaultFormFields = () =>
    Object.entries(SYSTEM_FIELDS).map(([systemKey, field], index) => ({
        ...field,
        systemKey,
        options: [],
        position: index,
    }));

// Checks the list of fields sent by the form builder. Returns { fields, errors }
const validateFormFields = (input) => {
    const errors = {};
    const list = Array.isArray(input) ? input : [];

    if (list.length === 0 || list.length > 30) {
        errors.fields = "A form needs between 1 and 30 fields.";
        return { fields: [], errors };
    }

    const usedSystemKeys = new Set();
    const fields = list.map((item, index) => {
        const label = cleanText(item?.label, 100);
        const type = item?.type;
        const systemKey = SYSTEM_FIELDS[item?.systemKey] ? item.systemKey : null;
        let options = [];

        if (!label) errors[`field-${index}`] = "Every field needs a label.";
        if (!FIELD_TYPES.includes(type)) errors[`field-${index}`] = `"${label}" has an invalid field type.`;

        if (CHOICE_TYPES.includes(type)) {
            const rawOptions = Array.isArray(item.options) ? item.options : [];
            options = [...new Set(rawOptions.map((option) => cleanText(option, 50)).filter(Boolean))].slice(0, 30);
            if (options.length === 0) errors[`field-${index}`] = `"${label}" needs at least one option.`;
        }

        if (systemKey) usedSystemKeys.add(systemKey);

        return {
            label,
            type,
            options,
            systemKey,
            // Name and email can never be optional
            required: systemKey === "fullName" || systemKey === "email" ? true : Boolean(item?.required),
            position: index,
        };
    });

    if (!usedSystemKeys.has("fullName") || !usedSystemKeys.has("email")) {
        errors.fields = "The Full Name and Email fields cannot be removed.";
    }
    if (list.length !== usedSystemKeys.size + list.filter((item) => !SYSTEM_FIELDS[item?.systemKey]).length) {
        errors.fields = "Each default field can only be used once.";
    }

    return { fields, errors };
};

// Checks what a participant typed. Returns { errors, cleaned }
// errors  = { fieldId: "message" }
// cleaned = { fieldId: value }
const validateAnswers = (formFields, answers) => {
    const errors = {};
    const cleaned = {};
    const given = answers && typeof answers === "object" ? answers : {};

    for (const field of formFields) {
        const rawValue = given[field.id];

        if (isEmpty(rawValue)) {
            if (field.required) errors[field.id] = `${field.label} is required.`;
            continue;
        }

        if (field.type === "checkbox") {
            const chosen = Array.isArray(rawValue) ? rawValue : [rawValue];
            if (!chosen.every((value) => field.options.includes(value))) {
                errors[field.id] = `${field.label} has an invalid choice.`;
            } else {
                cleaned[field.id] = chosen;
            }
            continue;
        }

        const value = cleanText(String(rawValue), field.type === "textarea" ? 2000 : 255);

        if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            errors[field.id] = "Please enter a valid email address.";
        } else if (field.type === "phone" && !/^\+?\d{7,15}$/.test(value.replace(/[\s-]/g, ""))) {
            errors[field.id] = "Please enter a valid phone number (7 to 15 digits).";
        } else if (field.type === "number" && isNaN(Number(value))) {
            errors[field.id] = `${field.label} must be a number.`;
        } else if (field.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            errors[field.id] = `${field.label} must be a valid date.`;
        } else if ((field.type === "dropdown" || field.type === "radio") && !field.options.includes(value)) {
            errors[field.id] = `${field.label} has an invalid choice.`;
        } else {
            cleaned[field.id] = value;
        }
    }

    return { errors, cleaned };
};

module.exports = { FIELD_TYPES, SYSTEM_FIELDS, createDefaultFormFields, validateFormFields, validateAnswers };
