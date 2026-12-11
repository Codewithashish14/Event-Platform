import { API_URL } from "./constants";

// One place for every call to the backend.
// - adds the login token
// - sends JSON (or FormData for file uploads)
// - throws an Error with .message and .errors (field errors) when something fails
export const apiRequest = async (path, { method = "GET", body, isFormData = false } = {}) => {
    // Admin pages use their own login token
    const isAdminPath = path.startsWith("/api/admin");
    const token = localStorage.getItem(isAdminPath ? "adminToken" : "token");
    const headers = {};

    if (token) headers.Authorization = "Bearer " + token;
    if (body && !isFormData) headers["Content-Type"] = "application/json";

    let response;
    try {
        response = await fetch(API_URL + path, {
            method,
            headers,
            body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
        });
    } catch (networkError) {
        // The browser could not get any answer: server is off, wrong address, or blocked by CORS
        const error = new Error(`Cannot reach the server at ${API_URL}. Check that the backend is running (npm run dev in the backend folder).`);
        error.status = 0;
        error.errors = {};
        throw error;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        // Token expired, invalid, or the account was deactivated -> send the user back to login
        const isLoginRequest = path.startsWith("/api/auth/login") || path.startsWith("/api/admin/login");
        if ((response.status === 401 || response.status === 403) && token && !isLoginRequest) {
            if (isAdminPath) {
                localStorage.removeItem("adminToken");
                localStorage.removeItem("admin");
                window.location.href = "/admin/login";
            } else {
                localStorage.removeItem("token");
                localStorage.removeItem("organization");
                window.location.href = response.status === 403 ? "/login?deactivated=1" : "/login";
            }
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
