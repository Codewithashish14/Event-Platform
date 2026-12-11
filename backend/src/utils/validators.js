// Small helper functions used for input validation.

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// Allows an optional + and 7 to 15 digits. Spaces and dashes are ignored.
const isPhone = (value) => /^\+?\d{7,15}$/.test(String(value).replace(/[\s-]/g, ""));

const isDateString = (value) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value).getTime());

const isTimeString = (value) => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const isEmpty = (value) =>
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0);

const isHttpUrl = (value) => /^https?:\/\/\S+$/.test(value);

// Turns anything into a trimmed string with a maximum length
const cleanText = (value, maxLength = 255) =>
    typeof value === "string" ? value.trim().slice(0, maxLength) : "";

// Only allow our own uploaded files or normal web links (blocks "javascript:..." links)
const cleanUrl = (value) => {
    const url = cleanText(value, 500);
    const isAllowed = url.startsWith("/uploads/") || url.startsWith("http://") || url.startsWith("https://");
    return isAllowed ? url : "";
};

module.exports = { isEmail, isPhone, isDateString, isTimeString, isHttpUrl, isEmpty, cleanText, cleanUrl };
