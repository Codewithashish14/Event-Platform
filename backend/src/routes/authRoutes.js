const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const requireAuth = require("../middleware/auth");
const { upload } = require("../middleware/upload");

const router = express.Router();

router.post("/register", upload.single("logo"), register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);

module.exports = router;
