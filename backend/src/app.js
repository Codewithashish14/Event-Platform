const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const config = require("./config");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { uploadFolder } = require("./middleware/upload");

const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const eventRoutes = require("./routes/eventRoutes");
const publicRoutes = require("./routes/publicRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Security headers. "cross-origin" lets the React app (other port) show uploaded images.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Which websites may call this API from the browser (CORS).
// Always allowed: CLIENT_URL from .env. While developing, any http://localhost:PORT or
// http://127.0.0.1:PORT is allowed too, because Parcel picks another port when 1234 is busy.

const isLocalAddress = (origin) =>
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(
    cors({
        origin: (origin, callback) => {
            const isAllowed =
                !origin ||
                origin === config.clientUrl ||
                (process.env.NODE_ENV !== "production" &&
                    isLocalAddress(origin));

            callback(null, isAllowed);
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json({ limit: "1mb" }));

// Uploaded images are public files
app.use("/uploads", express.static(uploadFolder));

// Slows down password guessing on login and signup
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    message: { message: "Too many attempts. Please try again after a few minutes." },
    skip: () => process.env.NODE_ENV === "test",
});

// Opening http://localhost:5000 in the browser shows this help page instead of "Cannot GET /"
app.get("/", (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Event Platform API</title></head>
<body style="font-family: Arial, sans-serif; max-width: 560px; margin: 60px auto; line-height: 1.6;">
    <h1>&#9989; The API is running</h1>
    <p>This address only serves data for the website. It has no pages of its own.</p>
    <p>To use the app, start the frontend (<code>npm start</code> in the frontend folder) and open
       <a href="${config.clientUrl}">${config.clientUrl}</a>.</p>
    <p>Health check: <a href="/api/health">/api/health</a></p>
</body>
</html>`);
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/admin", authLimiter, adminRoutes);

app.use("/api", notFound);
app.use(errorHandler);

module.exports = app;
