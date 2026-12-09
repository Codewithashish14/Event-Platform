const { Op } = require("sequelize");
const { Registration, TicketCategory } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { getAvailability } = require("../utils/availability");
const { toCsv } = require("../utils/csv");

// Builds the database query from the search box and filters.
// ?search=ravi&ticketCategoryId=2&from=2027-01-01&to=2027-01-31
const findParticipants = (eventId, query) => {
    const where = { eventId };

    if (query.search) {
        const text = `%${String(query.search).trim()}%`;
        where[Op.or] = [
            { fullName: { [Op.like]: text } },
            { email: { [Op.like]: text } },
            { phone: { [Op.like]: text } },
        ];
    }
    if (query.ticketCategoryId) where.ticketCategoryId = Number(query.ticketCategoryId);
    if (query.from || query.to) {
        where.createdAt = {};
        if (query.from) where.createdAt[Op.gte] = new Date(`${query.from}T00:00:00`);
        if (query.to) where.createdAt[Op.lte] = new Date(`${query.to}T23:59:59.999`);
    }

    return Registration.findAll({
        where,
        include: [{ model: TicketCategory, as: "ticketCategory", attributes: ["id", "name"] }],
        order: [["createdAt", "DESC"]],
    });
};

// GET /api/events/:eventId/registrations
const listParticipants = asyncHandler(async (req, res) => {
    const registrations = await findParticipants(req.event.id, req.query);
    res.json({ registrations });
});

// GET /api/events/:eventId/registrations/export
const exportParticipants = asyncHandler(async (req, res) => {
    const registrations = await findParticipants(req.event.id, req.query);

    // One column for every question that appears in the saved answers
    const questionLabels = [];
    for (const registration of registrations) {
        for (const answer of registration.answers) {
            if (!questionLabels.includes(answer.label)) questionLabels.push(answer.label);
        }
    }

    const rows = [["Registration ID", "Name", "Email", "Phone", "Ticket", "Registered At", ...questionLabels]];
    for (const registration of registrations) {
        const answerValues = questionLabels.map((label) => {
            const answer = registration.answers.find((item) => item.label === label);
            if (!answer) return "";
            return Array.isArray(answer.value) ? answer.value.join("; ") : answer.value;
        });

        rows.push([
            registration.registrationCode,
            registration.fullName,
            registration.email,
            registration.phone,
            registration.ticketCategory.name,
            registration.createdAt.toISOString(),
            ...answerValues,
        ]);
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${req.event.slug}-participants.csv"`);
    res.send(toCsv(rows));
});

// GET /api/events/:eventId/stats
const getStats = asyncHandler(async (req, res) => {
    const availability = await getAvailability(req.event);

    res.json({
        totalRegistrations: availability.totalRegistered,
        seatsRemaining: availability.seatsRemaining,
        maxRegistrations: req.event.maxRegistrations,
        perCategory: availability.ticketCategories,
    });
});

module.exports = { listParticipants, exportParticipants, getStats };
