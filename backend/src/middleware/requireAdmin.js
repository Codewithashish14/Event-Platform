const jwt = require("jsonwebtoken");
const config = require("../config");
const { Admin } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// Put this before any route that only the platform admin may use.
const requireAdmin = asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new AppError(401, "Please log in as admin.");

    let payload;
    try {
        payload = jwt.verify(token, config.jwtSecret);
    } catch (error) {
        throw new AppError(401, "Your session has expired. Please log in again.");
    }

    // An organization's token must never work here
    if (payload.role !== "admin") throw new AppError(401, "Please log in as admin.");

    const admin = await Admin.findByPk(payload.id);
    if (!admin) throw new AppError(401, "Admin account not found.");

    req.admin = admin;
    next();
});

module.exports = requireAdmin;
