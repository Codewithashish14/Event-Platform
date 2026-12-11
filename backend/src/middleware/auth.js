const jwt = require("jsonwebtoken");
const config = require("../config");
const { Organization } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// Put this before any route that needs a logged-in organization.
// The browser sends:  Authorization: Bearer <token>
const requireAuth = asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) throw new AppError(401, "Please log in to continue.");

    let payload;
    try {
        payload = jwt.verify(token, config.jwtSecret);
    } catch (error) {
        throw new AppError(401, "Your session has expired. Please log in again.");
    }

    // Admin tokens must never work on organization routes
    if (payload.role !== "organization") throw new AppError(401, "Please log in to continue.");

    const organization = await Organization.findByPk(payload.id);
    if (!organization) throw new AppError(401, "Account not found. Please log in again.");
    if (!organization.isActive) throw new AppError(403, "Your account has been deactivated. Please contact the platform admin.");

    req.organization = organization;
    next();
});

module.exports = requireAuth;
