const { fn, col } = require("sequelize");
const { Event, Registration } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { todayString } = require("../utils/dates");

// GET /api/dashboard
const getDashboard = asyncHandler(async (req, res) => {
    const events = await Event.findAll({
        where: { organizationId: req.organization.id },
        order: [["date", "ASC"]],
    });
    const eventIds = events.map((event) => event.id);

    // How many registrations each event has: [{ eventId: 1, count: 5 }]
    const counts = await Registration.findAll({
        where: { eventId: eventIds },
        attributes: ["eventId", [fn("COUNT", col("id")), "count"]],
        group: ["eventId"],
        raw: true,
    });

    const eventsWithCount = events.map((event) => {
        const row = counts.find((item) => item.eventId === event.id);
        return { ...event.toJSON(), registrationCount: row ? Number(row.count) : 0 };
    });

    const today = todayString();
    const isUpcoming = (event) => event.date >= today && event.status !== "cancelled";

    const upcomingEvents = eventsWithCount.filter(isUpcoming);
    const pastEvents = eventsWithCount.filter((event) => !isUpcoming(event)).reverse();
    const activeEvents = upcomingEvents.filter((event) => event.status === "published");

    const recentRegistrations = await Registration.findAll({
        where: { eventId: eventIds },
        include: [{ model: Event, as: "event", attributes: ["id", "name"] }],
        order: [["createdAt", "DESC"]],
        limit: 5,
    });

    res.json({
        stats: {
            totalEvents: events.length,
            activeEvents: activeEvents.length,
            totalRegistrations: eventsWithCount.reduce((sum, event) => sum + event.registrationCount, 0),
        },
        upcomingEvents,
        pastEvents,
        recentRegistrations,
    });
});

module.exports = { getDashboard };
