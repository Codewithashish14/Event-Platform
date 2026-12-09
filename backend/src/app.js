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

const app = express();

// Security headers. "cross-origin" lets the React app (other port) show uploaded images.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.clientUrl }));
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

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/public", publicRoutes);

app.use("/api", notFound);
app.use(errorHandler);

module.exports = app;
