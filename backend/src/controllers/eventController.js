const { fn, col } = require("sequelize");
const sequelize = require("../db");
const { Event, TicketCategory, FormField, Registration } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { createUniqueSlug } = require("../utils/slug");
const { todayString } = require("../utils/dates");
const { createDefaultLandingPage } = require("../utils/landingPage");
const { createDefaultFormFields } = require("../utils/formFieldRules");
const { findEventWithDetails, buildPublicEvent } = require("../utils/eventQueries");
const { isEmail, isPhone, isDateString, isTimeString, isHttpUrl, cleanText, cleanUrl } = require("../utils/validators");

// Checks the event form. Returns { values, errors }
const validateEventInput = (body, { checkDateIsFuture }) => {
    const values = {
        name: cleanText(body.name, 120),
        description: cleanText(body.description, 5000),
        category: cleanText(body.category, 50),
        date: body.date,
        startTime: body.startTime,
        endTime: body.endTime,
        mode: body.mode,
        venue: cleanText(body.venue, 255),
        organizerName: cleanText(body.organizerName, 100),
        contactEmail: cleanText(body.contactEmail, 150),
        contactPhone: cleanText(body.contactPhone, 30),
        bannerUrl: cleanUrl(body.bannerUrl),
        logoUrl: cleanUrl(body.logoUrl),
        images: (Array.isArray(body.images) ? body.images : []).map(cleanUrl).filter(Boolean).slice(0, 6),
        videoUrl: cleanText(body.videoUrl, 300),
    };

    const errors = {};
    if (values.name.length < 3) errors.name = "Event name must be at least 3 characters.";
    if (!values.category) errors.category = "Please choose a category.";
    if (!isDateString(values.date)) errors.date = "Please choose a valid date.";
    else if (checkDateIsFuture && values.date < todayString()) errors.date = "Event date cannot be in the past.";
    if (!isTimeString(values.startTime)) errors.startTime = "Please choose a start time.";
    if (!isTimeString(values.endTime)) errors.endTime = "Please choose an end time.";
    else if (isTimeString(values.startTime) && values.endTime <= values.startTime) {
        errors.endTime = "End time must be after the start time.";
    }
    if (!["online", "offline"].includes(values.mode)) errors.mode = "Choose online or offline.";
    if (!values.venue) errors.venue = "Venue or meeting link is required.";
    if (!values.organizerName) errors.organizerName = "Organizer name is required.";
    if (!isEmail(values.contactEmail)) errors.contactEmail = "Please enter a valid contact email.";
    if (values.contactPhone && !isPhone(values.contactPhone)) errors.contactPhone = "Please enter a valid phone number.";

    if (values.videoUrl && !isHttpUrl(values.videoUrl)) errors.videoUrl = "Enter a full link starting with https://";

    return { values, errors };
};

// GET /api/events
const listEvents = asyncHandler(async (req, res) => {
    const events = await Event.findAll({
        where: { organizationId: req.organization.id },
        order: [["date", "DESC"]],
    });

    const counts = await Registration.findAll({
        where: { eventId: events.map((event) => event.id) },
        attributes: ["eventId", [fn("COUNT", col("id")), "count"]],
        group: ["eventId"],
        raw: true,
    });

    res.json({
        events: events.map((event) => {
            const row = counts.find((item) => item.eventId === event.id);
            return { ...event.toJSON(), registrationCount: row ? Number(row.count) : 0 };
        }),
    });
});

// POST /api/events
const createEvent = asyncHandler(async (req, res) => {
    const { values, errors } = validateEventInput(req.body, { checkDateIsFuture: true });
    if (Object.keys(errors).length > 0) throw new AppError(400, "Please fix the highlighted fields.", errors);

    const slug = await createUniqueSlug(values.name);

    // Create the event and its starter data together. If one step fails, nothing is saved.
    const eventId = await sequelize.transaction(async (transaction) => {
        const event = await Event.create(
            {
                ...values,
                slug,
                organizationId: req.organization.id,
                status: "draft",
                landingPage: createDefaultLandingPage(values),
            },
            { transaction }
        );

        await TicketCategory.create({ eventId: event.id, name: "General", quantity: 100 }, { transaction });
        await FormField.bulkCreate(
            createDefaultFormFields().map((field) => ({ ...field, eventId: event.id })),
            { transaction }
        );

        return event.id;
    });

    res.status(201).json({ event: await findEventWithDetails({ id: eventId }) });
});

// GET /api/events/:eventId
const getEvent = asyncHandler(async (req, res) => {
    res.json({ event: await findEventWithDetails({ id: req.event.id }) });
});

// PUT /api/events/:eventId
const updateEvent = asyncHandler(async (req, res) => {
    const { values, errors } = validateEventInput(req.body, { checkDateIsFuture: false });
    if (Object.keys(errors).length > 0) throw new AppError(400, "Please fix the highlighted fields.", errors);

    await req.event.update(values);
    res.json({ event: await findEventWithDetails({ id: req.event.id }) });
});

// DELETE /api/events/:eventId
const deleteEvent = asyncHandler(async (req, res) => {
    await req.event.destroy(); // registrations, tickets and form fields are deleted with it
    res.json({ message: "Event deleted." });
});

// PATCH /api/events/:eventId/status   body: { action: "publish" }
const updateStatus = asyncHandler(async (req, res) => {
    const { action } = req.body;
    const event = req.event;

    if (action === "publish") {
        if (event.status === "cancelled") throw new AppError(400, "A cancelled event cannot be published.");
        if (event.takenDown) throw new AppError(400, "This event was taken down by the platform admin and cannot be published.");
        const ticketCount = await TicketCategory.count({ where: { eventId: event.id } });
        if (ticketCount === 0) throw new AppError(400, "Add at least one ticket category before publishing.");
        await event.update({ status: "published" });
    } else if (action === "unpublish") {
        await event.update({ status: "unpublished" });
    } else if (action === "cancel") {
        await event.update({ status: "cancelled" });
    } else if (action === "close-registrations") {
        await event.update({ registrationsClosed: true });
    } else if (action === "open-registrations") {
        await event.update({ registrationsClosed: false });
    } else {
        throw new AppError(400, "Unknown action.");
    }

    res.json({ event: await findEventWithDetails({ id: event.id }) });
});

// GET /api/events/:eventId/preview  - same data as the public page, even when the event is a draft
const previewEvent = asyncHandler(async (req, res) => {
    const event = await findEventWithDetails({ id: req.event.id });
    res.json({ event: await buildPublicEvent(event) });
});

module.exports = { listEvents, createEvent, getEvent, updateEvent, deleteEvent, updateStatus, previewEvent };
