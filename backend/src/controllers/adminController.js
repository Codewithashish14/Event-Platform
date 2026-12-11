const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { fn, col } = require("sequelize");
const config = require("../config");
const { Admin, Organization, Event, Registration } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { cleanText } = require("../utils/validators");

// How many registrations each event has: { eventId: count }
const countRegistrationsByEvent = async () => {
    const rows = await Registration.findAll({
        attributes: ["eventId", [fn("COUNT", col("id")), "count"]],
        group: ["eventId"],
        raw: true,
    });
    const counts = {};
    rows.forEach((row) => {
        counts[row.eventId] = Number(row.count);
    });
    return counts;
};

// POST /api/admin/login
const login = asyncHandler(async (req, res) => {
    const email = cleanText(req.body.email, 150).toLowerCase();
    const password = req.body.password || "";

    const admin = await Admin.findOne({ where: { email } });
    const passwordMatches = admin && (await bcrypt.compare(password, admin.passwordHash));
    if (!passwordMatches) throw new AppError(401, "Invalid email or password.");

    const token = jwt.sign({ id: admin.id, role: "admin" }, config.jwtSecret, { expiresIn: "1d" });
    res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
});

// GET /api/admin/overview  - platform totals
const getOverview = asyncHandler(async (req, res) => {
    res.json({
        totalOrganizations: await Organization.count(),
        activeOrganizations: await Organization.count({ where: { isActive: true } }),
        totalEvents: await Event.count(),
        publishedEvents: await Event.count({ where: { status: "published", takenDown: false } }),
        totalRegistrations: await Registration.count(),
    });
});

// GET /api/admin/organizations
const listOrganizations = asyncHandler(async (req, res) => {
    const organizations = await Organization.findAll({ order: [["createdAt", "DESC"]] });
    const events = await Event.findAll({ attributes: ["id", "organizationId"], raw: true });
    const registrationCounts = await countRegistrationsByEvent();

    res.json({
        organizations: organizations.map((organization) => {
            const ownEvents = events.filter((event) => event.organizationId === organization.id);
            return {
                ...organization.toSafeJSON(),
                eventCount: ownEvents.length,
                registrationCount: ownEvents.reduce((sum, event) => sum + (registrationCounts[event.id] || 0), 0),
            };
        }),
    });
});

// PATCH /api/admin/organizations/:id/status   body: { isActive: false }
const setOrganizationActive = asyncHandler(async (req, res) => {
    const organization = await Organization.findByPk(req.params.id);
    if (!organization) throw new AppError(404, "Organization not found.");
    if (typeof req.body.isActive !== "boolean") throw new AppError(400, "isActive must be true or false.");

    await organization.update({ isActive: req.body.isActive });
    res.json({ organization: organization.toSafeJSON() });
});

// GET /api/admin/events
const listEvents = asyncHandler(async (req, res) => {
    const events = await Event.findAll({
        include: [{ model: Organization, as: "organization", attributes: ["id", "name", "email"] }],
        order: [["createdAt", "DESC"]],
    });
    const registrationCounts = await countRegistrationsByEvent();

    res.json({
        events: events.map((event) => ({
            id: event.id,
            name: event.name,
            slug: event.slug,
            date: event.date,
            status: event.status,
            takenDown: event.takenDown,
            takedownReason: event.takedownReason,
            organization: event.organization,
            registrationCount: registrationCounts[event.id] || 0,
        })),
    });
});

// PATCH /api/admin/events/:id/takedown   body: { takenDown: true, reason: "Spam" }
const setEventTakedown = asyncHandler(async (req, res) => {
    const event = await Event.findByPk(req.params.id);
    if (!event) throw new AppError(404, "Event not found.");
    if (typeof req.body.takenDown !== "boolean") throw new AppError(400, "takenDown must be true or false.");

    await event.update({
        takenDown: req.body.takenDown,
        takedownReason: req.body.takenDown ? cleanText(req.body.reason, 255) || "Reported as inappropriate." : null,
    });
    res.json({ event: { id: event.id, takenDown: event.takenDown, takedownReason: event.takedownReason } });
});

module.exports = { login, getOverview, listOrganizations, setOrganizationActive, listEvents, setEventTakedown };
