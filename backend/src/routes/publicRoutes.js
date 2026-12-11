const express = require("express");
const rateLimit = require("express-rate-limit");
const { getPublicEvent, registerForEvent, getRegistration, downloadTicket, uploadAnswerFile } = require("../controllers/publicController");
const { uploadDocument } = require("../middleware/upload");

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
router.get("/registrations/:code/ticket", downloadTicket);
router.post("/uploads", registerLimiter, uploadDocument.single("file"), uploadAnswerFile);

module.exports = router;
