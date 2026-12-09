const express = require("express");
const requireAuth = require("../middleware/auth");
const { upload } = require("../middleware/upload");
const AppError = require("../utils/AppError");

const router = express.Router();

// POST /api/uploads   form field name: "image"
router.post("/", requireAuth, upload.single("image"), (req, res) => {
    if (!req.file) throw new AppError(400, "Please choose an image.");
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
