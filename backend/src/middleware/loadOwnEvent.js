const { Event } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// ACCESS CONTROL: finds the event from :eventId, but ONLY if it belongs to the logged-in organization.
// If the event belongs to someone else we answer 404 (same as "does not exist"),
// so nobody can even find out that another organization's event exists.
const loadOwnEvent = asyncHandler(async (req, res, next) => {
    const event = await Event.findOne({
        where: { id: req.params.eventId, organizationId: req.organization.id },
    });

    if (!event) throw new AppError(404, "Event not found.");

    req.event = event;
    next();
});

module.exports = loadOwnEvent;
