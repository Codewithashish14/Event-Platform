const express = require("express");
const requireAdmin = require("../middleware/requireAdmin");
const admin = require("../controllers/adminController");

const router = express.Router();

router.post("/login", admin.login);

// Everything below needs an admin login
router.use(requireAdmin);

router.get("/overview", admin.getOverview);
router.get("/organizations", admin.listOrganizations);
router.patch("/organizations/:id/status", admin.setOrganizationActive);
router.get("/events", admin.listEvents);
router.patch("/events/:id/takedown", admin.setEventTakedown);

module.exports = router;
