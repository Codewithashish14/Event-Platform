const { cleanText, isEmpty } = require("./validators");

const FIELD_TYPES = ["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date", "file"];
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

// "" or undefined -> null (no rule). Otherwise a number, or NaN when it is not a number.
const toNumberOrNull = (value) => (value === "" || value === undefined || value === null ? null : Number(value));

// Cleans the optional rules of one field. Returns { rules, error }
//   text / long text -> minLength, maxLength
//   number           -> min, max
const cleanValidationRules = (type, input) => {
    const rules = {};
    const given = input || {};

    if (type === "text" || type === "textarea") {
        const minLength = toNumberOrNull(given.minLength);
        const maxLength = toNumberOrNull(given.maxLength);

        for (const value of [minLength, maxLength]) {
            if (value !== null && (!Number.isInteger(value) || value < 0 || value > 2000)) {
                return { rules: {}, error: "Length rules must be whole numbers between 0 and 2000." };
            }
        }
        if (minLength !== null && maxLength !== null && minLength > maxLength) {
            return { rules: {}, error: "Minimum length cannot be bigger than the maximum length." };
        }
        if (minLength !== null) rules.minLength = minLength;
        if (maxLength !== null) rules.maxLength = maxLength;
    }

    if (type === "number") {
        const min = toNumberOrNull(given.min);
        const max = toNumberOrNull(given.max);

        if ((min !== null && isNaN(min)) || (max !== null && isNaN(max))) {
            return { rules: {}, error: "Number rules must be numbers." };
        }
        if (min !== null && max !== null && min > max) {
            return { rules: {}, error: "Minimum value cannot be bigger than the maximum value." };
        }
        if (min !== null) rules.min = min;
        if (max !== null) rules.max = max;
    }

    return { rules, error: "" };
};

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

        const { rules, error } = cleanValidationRules(type, item?.validation);
        if (error) errors[`field-${index}`] = `"${label}": ${error}`;

        if (systemKey) usedSystemKeys.add(systemKey);

        return {
            label,
            type,
            options,
            validation: rules,
            systemKey,
            // Name and email can never be optional
            required: systemKey === "fullName" || systemKey === "email" ? true : Boolean(item?.required),
            position: index,
        };
    });

    if (!usedSystemKeys.has("fullName") || !usedSystemKeys.has("email")) {
        errors.fields = "The Full Name and Email fields cannot be removed.";
    }

    // Each default field (name, email, phone) may appear only once
    const systemFieldCount = list.filter((item) => SYSTEM_FIELDS[item?.systemKey]).length;
    if (systemFieldCount !== usedSystemKeys.size) {
        errors.fields = "Each default field can only be used once.";
    }

    return { fields, errors };
};

// Checks one answer. Returns an error message, or "" when the answer is fine.
const checkValue = (field, value) => {
    const rules = field.validation || {};

    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address.";
    if (field.type === "phone" && !/^\+?\d{7,15}$/.test(value.replace(/[\s-]/g, ""))) {
        return "Please enter a valid phone number (7 to 15 digits).";
    }
    if (field.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${field.label} must be a valid date.`;
    if ((field.type === "dropdown" || field.type === "radio") && !field.options.includes(value)) {
        return `${field.label} has an invalid choice.`;
    }
    // Files are uploaded first (separate request), and the answer is the saved file address
    if (field.type === "file" && !/^\/uploads\/[a-f0-9]+\.(jpg|png|webp|gif|pdf)$/.test(value)) {
        return `Please upload a file for ${field.label}.`;
    }

    if (field.type === "number") {
        if (isNaN(Number(value))) return `${field.label} must be a number.`;
        if (rules.min !== undefined && Number(value) < rules.min) return `${field.label} must be at least ${rules.min}.`;
        if (rules.max !== undefined && Number(value) > rules.max) return `${field.label} must be at most ${rules.max}.`;
    }

    if (field.type === "text" || field.type === "textarea") {
        if (rules.minLength !== undefined && value.length < rules.minLength) {
            return `${field.label} must be at least ${rules.minLength} characters.`;
        }
        if (rules.maxLength !== undefined && value.length > rules.maxLength) {
            return `${field.label} must be at most ${rules.maxLength} characters.`;
        }
    }

    return "";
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
            if (chosen.every((value) => field.options.includes(value))) cleaned[field.id] = chosen;
            else errors[field.id] = `${field.label} has an invalid choice.`;
            continue;
        }

        const value = cleanText(String(rawValue), field.type === "textarea" ? 2000 : 255);
        const error = checkValue(field, value);

        if (error) errors[field.id] = error;
        else cleaned[field.id] = value;
    }

    return { errors, cleaned };
};

module.exports = { FIELD_TYPES, SYSTEM_FIELDS, createDefaultFormFields, validateFormFields, validateAnswers };
