import { API_URL } from "./constants";

// "2027-03-15" -> "15 Mar 2027"
export const formatDate = (dateText) => {
    if (!dateText) return "";
    const [year, month, day] = dateText.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

// "14:30" -> "2:30 PM"
export const formatTime = (timeText) => {
    if (!timeText) return "";
    const [hours, minutes] = timeText.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

// "2027-03-15T10:20:30.000Z" -> "15 Mar 2027, 3:50 PM"
export const formatDateTime = (isoText) => {
    if (!isoText) return "";
    return new Date(isoText).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

// Uploaded images are served by the backend, so "/uploads/a.png" needs the API address in front
export const imageUrl = (path) => {
    if (!path) return "";
    return path.startsWith("/uploads") ? API_URL + path : path;
};
