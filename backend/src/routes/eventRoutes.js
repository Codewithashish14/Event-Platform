const express = require("express");
const requireAuth = require("../middleware/auth");
const loadOwnEvent = require("../middleware/loadOwnEvent");
const event = require("../controllers/eventController");
const { saveLandingPage } = require("../controllers/landingPageController");
const { saveFormFields } = require("../controllers/formFieldController");
const { saveTickets } = require("../controllers/ticketController");
const participant = require("../controllers/participantController");

const router = express.Router();

// Every route in this file needs a logged-in organization
router.use(requireAuth);

router.get("/", event.listEvents);
router.post("/", event.createEvent);

// Every route below has :eventId, so loadOwnEvent checks that the event belongs to this organization
router.use("/:eventId", loadOwnEvent);

router.get("/:eventId", event.getEvent);
router.put("/:eventId", event.updateEvent);
router.delete("/:eventId", event.deleteEvent);
router.patch("/:eventId/status", event.updateStatus);
router.get("/:eventId/preview", event.previewEvent);

router.put("/:eventId/landing-page", saveLandingPage);
router.put("/:eventId/form-fields", saveFormFields);
router.put("/:eventId/tickets", saveTickets);

router.get("/:eventId/stats", participant.getStats);
router.get("/:eventId/registrations", participant.listParticipants);
router.get("/:eventId/registrations/export", participant.exportParticipants);

module.exports = router;
