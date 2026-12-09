const express = require("express");
const rateLimit = require("express-rate-limit");
const { getPublicEvent, registerForEvent, getRegistration } = require("../controllers/publicController");

const router = express.Router();

// Stops one computer from sending hundreds of registrations
const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    message: { message: "Too many attempts. Please try again after a few minutes." },
    skip: () => process.env.NODE_ENV === "test",
});

router.get("/events/:slug", getPublicEvent);
router.post("/events/:slug/register", registerLimiter, registerForEvent);
router.get("/registrations/:code", getRegistration);

module.exports = router;
