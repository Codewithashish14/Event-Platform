const sequelize = require("../db");
const { TicketCategory, Registration } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { isDateString, cleanText } = require("../utils/validators");

// PUT /api/events/:eventId/tickets
// body: { maxRegistrations, registrationStart, registrationEnd, categories: [{ id?, name, quantity }] }
const saveTickets = asyncHandler(async (req, res) => {
    const event = req.event;
    const errors = {};

    // ---- Event level settings ----
    const maxRegistrations = req.body.maxRegistrations === "" || req.body.maxRegistrations == null
        ? null
        : Number(req.body.maxRegistrations);
    const registrationStart = req.body.registrationStart || null;
    const registrationEnd = req.body.registrationEnd || null;

    if (maxRegistrations !== null && (!Number.isInteger(maxRegistrations) || maxRegistrations < 1)) {
        errors.maxRegistrations = "Maximum registrations must be a whole number of 1 or more.";
    }
    if (registrationStart && !isDateString(registrationStart)) errors.registrationStart = "Invalid start date.";
    if (registrationEnd && !isDateString(registrationEnd)) errors.registrationEnd = "Invalid end date.";
    if (registrationStart && registrationEnd && registrationEnd < registrationStart) {
        errors.registrationEnd = "End date must be after the start date.";
    }

    // ---- Ticket categories ----
    const incoming = Array.isArray(req.body.categories) ? req.body.categories : [];
    if (incoming.length === 0 || incoming.length > 10) errors.categories = "Add between 1 and 10 ticket categories.";

    const existing = await TicketCategory.findAll({ where: { eventId: event.id } });
    const registeredCounts = {};
    for (const category of existing) {
        registeredCounts[category.id] = await Registration.count({ where: { ticketCategoryId: category.id } });
    }
    const totalRegistered = Object.values(registeredCounts).reduce((sum, count) => sum + count, 0);

    if (maxRegistrations !== null && maxRegistrations < totalRegistered) {
        errors.maxRegistrations = `${totalRegistered} people have already registered.`;
    }

    const categories = incoming.map((item, index) => {
        const name = cleanText(item?.name, 60);
        const quantity = Number(item?.quantity);
        const id = item?.id ? Number(item.id) : null;

        if (!name) errors[`category-${index}`] = "Every ticket category needs a name.";
        else if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
            errors[`category-${index}`] = `"${name}" needs a quantity between 1 and 100000.`;
        } else if (id && quantity < (registeredCounts[id] || 0)) {
            errors[`category-${index}`] = `"${name}" already has ${registeredCounts[id]} registrations.`;
        }

        if (id && !existing.some((category) => category.id === id)) {
            errors[`category-${index}`] = "This ticket category does not belong to this event.";
        }

        return { id, name, quantity };
    });

    // A category that already has registrations cannot be removed
    const keptIds = categories.map((category) => category.id).filter(Boolean);
    const removed = existing.filter((category) => !keptIds.includes(category.id));
    for (const category of removed) {
        if (registeredCounts[category.id] > 0) {
            errors.categories = `"${category.name}" cannot be removed because people have registered for it.`;
        }
    }

    if (Object.keys(errors).length > 0) throw new AppError(400, "Please fix the highlighted fields.", errors);

    await sequelize.transaction(async (transaction) => {
        await event.update({ maxRegistrations, registrationStart, registrationEnd }, { transaction });

        for (const category of removed) await category.destroy({ transaction });

        for (const category of categories) {
            if (category.id) {
                await TicketCategory.update(
                    { name: category.name, quantity: category.quantity },
                    { where: { id: category.id }, transaction }
                );
            } else {
                await TicketCategory.create(
                    { eventId: event.id, name: category.name, quantity: category.quantity },
                    { transaction }
                );
            }
        }
    });

    const ticketCategories = await TicketCategory.findAll({ where: { eventId: event.id }, order: [["id", "ASC"]] });
    res.json({ ticketCategories, maxRegistrations, registrationStart, registrationEnd });
});

module.exports = { saveTickets };
