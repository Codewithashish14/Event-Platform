// Client-side checks. The server checks everything again, so these only give quick feedback.

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isPhone = (value) => /^\+?\d{7,15}$/.test(String(value).replace(/[\s-]/g, ""));

const isEmpty = (value) =>
    value === undefined || value === null || String(value).trim() === "" || (Array.isArray(value) && value.length === 0);

export const validateLogin = (values) => {
    const errors = {};
    if (!isEmail(values.email)) errors.email = "Please enter a valid email address.";
    if (!values.password) errors.password = "Password is required.";
    return errors;
};

export const validateSignup = (values) => {
    const errors = {};
    if (values.name.trim().length < 2) errors.name = "Organization name is required.";
    if (!isEmail(values.email)) errors.email = "Please enter a valid email address.";
    if (!isPhone(values.phone)) errors.phone = "Please enter a valid phone number.";
    if (values.password.length < 8) errors.password = "Password must be at least 8 characters.";
    if (values.password !== values.confirmPassword) errors.confirmPassword = "Passwords do not match.";
    return errors;
};

export const validateEventForm = (values) => {
    const errors = {};
    if (values.name.trim().length < 3) errors.name = "Event name must be at least 3 characters.";
    if (!values.category) errors.category = "Please choose a category.";
    if (!values.date) errors.date = "Please choose a date.";
    if (!values.startTime) errors.startTime = "Please choose a start time.";
    if (!values.endTime) errors.endTime = "Please choose an end time.";
    else if (values.startTime && values.endTime <= values.startTime) errors.endTime = "End time must be after the start time.";
    if (!values.venue.trim()) errors.venue = "Venue or meeting link is required.";
    if (!values.organizerName.trim()) errors.organizerName = "Organizer name is required.";
    if (!isEmail(values.contactEmail)) errors.contactEmail = "Please enter a valid contact email.";
    if (values.contactPhone && !isPhone(values.contactPhone)) errors.contactPhone = "Please enter a valid phone number.";
    if (values.videoUrl && !/^https?:\/\/\S+$/.test(values.videoUrl)) errors.videoUrl = "Enter a full link starting with https://";
    return errors;
};

// Checks the answers on the public registration form. Returns { fieldId: "message" }
export const validateAnswers = (formFields, answers) => {
    const errors = {};

    for (const field of formFields) {
        const value = answers[field.id];

        if (isEmpty(value)) {
            if (field.required) errors[field.id] = `${field.label} is required.`;
            continue;
        }

        if (field.type === "email" && !isEmail(value)) errors[field.id] = "Please enter a valid email address.";
        if (field.type === "phone" && !isPhone(value)) errors[field.id] = "Please enter a valid phone number (7 to 15 digits).";
        if (field.type === "number" && isNaN(Number(value))) errors[field.id] = `${field.label} must be a number.`;

        // Optional rules set by the organizer
        const rules = field.validation || {};
        if (field.type === "number" && !isNaN(Number(value))) {
            if (rules.min !== undefined && Number(value) < rules.min) errors[field.id] = `${field.label} must be at least ${rules.min}.`;
            if (rules.max !== undefined && Number(value) > rules.max) errors[field.id] = `${field.label} must be at most ${rules.max}.`;
        }
        if (field.type === "text" || field.type === "textarea") {
            if (rules.minLength !== undefined && value.length < rules.minLength) errors[field.id] = `${field.label} must be at least ${rules.minLength} characters.`;
            if (rules.maxLength !== undefined && value.length > rules.maxLength) errors[field.id] = `${field.label} must be at most ${rules.maxLength} characters.`;
        }
    }

    return errors;
};
