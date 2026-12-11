const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config");
const { Organization } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { removeUploadedFile } = require("../middleware/upload");
const { isEmail, isPhone, cleanText } = require("../utils/validators");

const createToken = (organization) =>
    jwt.sign({ id: organization.id, role: "organization" }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

// POST /api/auth/register  (multipart form, because it can include a logo file)
const register = asyncHandler(async (req, res) => {
    const name = cleanText(req.body.name, 100);
    const email = cleanText(req.body.email, 150).toLowerCase();
    const phone = cleanText(req.body.phone, 30);
    const password = req.body.password || "";
    const description = cleanText(req.body.description, 1000);

    const errors = {};
    if (name.length < 2) errors.name = "Organization name is required.";
    if (!isEmail(email)) errors.email = "Please enter a valid email address.";
    if (!isPhone(phone)) errors.phone = "Please enter a valid phone number.";
    if (password.length < 8) errors.password = "Password must be at least 8 characters.";

    if (!errors.email && (await Organization.findOne({ where: { email } }))) {
        errors.email = "An account with this email already exists.";
    }

    if (Object.keys(errors).length > 0) {
        removeUploadedFile(req.file);
        throw new AppError(400, "Please fix the highlighted fields.", errors);
    }

    const organization = await Organization.create({
        name,
        email,
        phone,
        description,
        // Only the hash is saved. The real password is never stored.
        passwordHash: await bcrypt.hash(password, 10),
        logoUrl: req.file ? `/uploads/${req.file.filename}` : null,
    });

    res.status(201).json({ token: createToken(organization), organization: organization.toSafeJSON() });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
    const email = cleanText(req.body.email, 150).toLowerCase();
    const password = req.body.password || "";

    const organization = await Organization.findOne({ where: { email } });
    const passwordMatches = organization && (await bcrypt.compare(password, organization.passwordHash));

    // Same message for "no such email" and "wrong password", so attackers learn nothing
    if (!passwordMatches) throw new AppError(401, "Invalid email or password.");
    if (!organization.isActive) throw new AppError(403, "Your account has been deactivated. Please contact the platform admin.");

    res.json({ token: createToken(organization), organization: organization.toSafeJSON() });
});

// GET /api/auth/me
const getMe = (req, res) => {
    res.json({ organization: req.organization.toSafeJSON() });
};

module.exports = { register, login, getMe };
