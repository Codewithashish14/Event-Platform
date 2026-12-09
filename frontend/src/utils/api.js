import { API_URL } from "./constants";

// One place for every call to the backend.
// - adds the login token
// - sends JSON (or FormData for file uploads)
// - throws an Error with .message and .errors (field errors) when something fails
export const apiRequest = async (path, { method = "GET", body, isFormData = false } = {}) => {
    const token = localStorage.getItem("token");
    const headers = {};

    if (token) headers.Authorization = "Bearer " + token;
    if (body && !isFormData) headers["Content-Type"] = "application/json";

    const response = await fetch(API_URL + path, {
        method,
        headers,
        body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        // Token expired or invalid -> send the user back to login
        if (response.status === 401 && token && !path.startsWith("/api/auth/login")) {
            localStorage.removeItem("token");
            localStorage.removeItem("organization");
            window.location.href = "/login";
        }

        const error = new Error(data.message || "Something went wrong. Please try again.");
        error.status = response.status;
        error.errors = data.errors || {};
        throw error;
    }

    return data;
};

// Downloads a file (used for the CSV export)
export const apiDownload = async (path, fileName) => {
    const response = await fetch(API_URL + path, {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    });

    if (!response.ok) throw new Error("Could not download the file.");

    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
};
