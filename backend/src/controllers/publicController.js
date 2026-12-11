const sequelize = require("../db");
const { Event, Organization, Registration, TicketCategory } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const createRegistrationCode = require("../utils/registrationCode");
const { sendRegistrationEmail } = require("../utils/email");
const { getAvailability, getRegistrationStatus } = require("../utils/availability");
const { findEventWithDetails, buildPublicEvent } = require("../utils/eventQueries");
const { validateAnswers } = require("../utils/formFieldRules");
const { createQrDataUrl, sendTicketPdf } = require("../utils/ticket");

// Only published events are visible to the public.
// Events taken down by the admin, or owned by a deactivated organization, are hidden too.
const findPublishedEvent = async (slug) => {
    const event = await findEventWithDetails({ slug, status: "published", takenDown: false });
    const organization = event && (await Organization.findByPk(event.organizationId));

    if (!event || !organization.isActive) throw new AppError(404, "This event was not found or is not available.");
    return event;
};

// GET /api/public/events/:slug
const getPublicEvent = asyncHandler(async (req, res) => {
    const event = await findPublishedEvent(req.params.slug);
    res.json({ event: await buildPublicEvent(event) });
});

// POST /api/public/events/:slug/register
// body: { ticketCategoryId: 1, answers: { <fieldId>: "value" } }
const registerForEvent = asyncHandler(async (req, res) => {
    const event = await findPublishedEvent(req.params.slug);

    // IMMEDIATE = lock the database while we check seats and save,
    // so two people can never take the last seat at the same time.
    const result = await sequelize.transaction({ type: "IMMEDIATE" }, async (transaction) => {
        const availability = await getAvailability(event, transaction);

        const status = getRegistrationStatus(event, availability);
        if (!status.isOpen) throw new AppError(400, status.message);

        const ticket = availability.ticketCategories.find((item) => item.id === Number(req.body.ticketCategoryId));
        if (!ticket) throw new AppError(400, "Please choose a ticket category.", { ticketCategoryId: "Please choose a ticket." });
        if (ticket.remaining <= 0) {
            throw new AppError(400, `Sorry, "${ticket.name}" is sold out.`, { ticketCategoryId: "This ticket is sold out." });
        }

        const { errors, cleaned } = validateAnswers(event.formFields, req.body.answers);
        if (Object.keys(errors).length > 0) throw new AppError(400, "Please fix the highlighted fields.", errors);

        // Every answer is saved together with its question label
        const answers = event.formFields
            .filter((field) => cleaned[field.id] !== undefined)
            .map((field) => ({ label: field.label, value: cleaned[field.id] }));

        // Copy name, email and phone into their own columns (for search and email)
        const systemValue = (key) => {
            const field = event.formFields.find((item) => item.systemKey === key);
            return field ? cleaned[field.id] || null : null;
        };
        const email = String(systemValue("email")).toLowerCase();

        const alreadyRegistered = await Registration.findOne({ where: { eventId: event.id, email }, transaction });
        if (alreadyRegistered) {
            throw new AppError(400, "This email is already registered for the event.", {
                email: "This email is already registered.",
            });
        }

        const registration = await Registration.create(
            {
                eventId: event.id,
                ticketCategoryId: ticket.id,
                registrationCode: createRegistrationCode(),
                fullName: systemValue("fullName"),
                email,
                phone: systemValue("phone"),
                answers,
            },
            { transaction }
        );

        return { registration, ticketName: ticket.name };
    });

    // The email is sent AFTER saving. If email fails, the registration is still valid.
    sendRegistrationEmail({ registration: result.registration, event, ticketName: result.ticketName }).catch((error) =>
        console.error("Could not send confirmation email:", error.message)
    );

    res.status(201).json({ registrationCode: result.registration.registrationCode });
});

const findRegistrationByCode = async (code) => {
    const registration = await Registration.findOne({
        where: { registrationCode: code },
        include: [
            { model: Event, as: "event" },
            { model: TicketCategory, as: "ticketCategory", attributes: ["name"] },
        ],
    });
    if (!registration) throw new AppError(404, "Registration not found.");
    return registration;
};

// GET /api/public/registrations/:code/ticket   (downloads the PDF ticket with a QR code)
const downloadTicket = asyncHandler(async (req, res) => {
    const registration = await findRegistrationByCode(req.params.code);
    await sendTicketPdf(res, { registration, event: registration.event, ticketName: registration.ticketCategory.name });
});

// POST /api/public/uploads   (a participant uploads a file for a "file" form field)
const uploadAnswerFile = (req, res) => {
    if (!req.file) throw new AppError(400, "Please choose a file.");
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
};

// GET /api/public/registrations/:code   (for the confirmation page)
const getRegistration = asyncHandler(async (req, res) => {
    const registration = await findRegistrationByCode(req.params.code);

    const { event } = registration;
    res.json({
        registration: {
            registrationCode: registration.registrationCode,
            fullName: registration.fullName,
            email: registration.email,
            ticketName: registration.ticketCategory.name,
            createdAt: registration.createdAt,
            qrDataUrl: await createQrDataUrl(registration.registrationCode),
            event: {
                name: event.name,
                slug: event.slug,
                date: event.date,
                startTime: event.startTime,
                endTime: event.endTime,
                mode: event.mode,
                venue: event.venue,
            },
        },
    });
});

module.exports = { getPublicEvent, registerForEvent, getRegistration, downloadTicket, uploadAnswerFile };
