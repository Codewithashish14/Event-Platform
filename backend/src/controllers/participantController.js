const { Op } = require("sequelize");
const { Registration, TicketCategory } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { getAvailability } = require("../utils/availability");
const { toCsv } = require("../utils/csv");
const { dateToString, todayString } = require("../utils/dates");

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
    const baseUrl = `${req.protocol}://${req.get("host")}`;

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
            if (Array.isArray(answer.value)) return answer.value.join("; ");
            // Uploaded files: give the full link, so it opens from the spreadsheet
            return String(answer.value).startsWith("/uploads/") ? `${baseUrl}${answer.value}` : answer.value;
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

// Registrations per day for the last 30 days (days without registrations count as 0)
const countRegistrationsPerDay = async (eventId) => {
    const registrations = await Registration.findAll({ where: { eventId }, attributes: ["createdAt"] });
    if (registrations.length === 0) return [];

    const countByDay = {};
    registrations.forEach((registration) => {
        const day = dateToString(registration.createdAt);
        countByDay[day] = (countByDay[day] || 0) + 1;
    });

    // Walk from the first registration day to today
    const firstDay = Object.keys(countByDay).sort()[0];
    const [year, month, day] = firstDay.split("-").map(Number);
    const result = [];
    for (let date = new Date(year, month - 1, day); dateToString(date) <= todayString(); date.setDate(date.getDate() + 1)) {
        result.push({ date: dateToString(date), count: countByDay[dateToString(date)] || 0 });
    }

    return result.slice(-30);
};

// GET /api/events/:eventId/stats
const getStats = asyncHandler(async (req, res) => {
    const availability = await getAvailability(req.event);

    res.json({
        totalRegistrations: availability.totalRegistered,
        seatsRemaining: availability.seatsRemaining,
        maxRegistrations: req.event.maxRegistrations,
        perCategory: availability.ticketCategories,
        registrationsOverTime: await countRegistrationsPerDay(req.event.id),
    });
});

module.exports = { listParticipants, exportParticipants, getStats };
