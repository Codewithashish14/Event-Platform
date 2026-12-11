const { Event, FormField, TicketCategory } = require("../models");
const { getAvailability, getRegistrationStatus } = require("./availability");

// Finds one event together with its form fields and ticket categories
const findEventWithDetails = (where) =>
    Event.findOne({
        where,
        include: [
            { model: FormField, as: "formFields" },
            { model: TicketCategory, as: "ticketCategories" },
        ],
        order: [
            [{ model: FormField, as: "formFields" }, "position", "ASC"],
            [{ model: TicketCategory, as: "ticketCategories" }, "id", "ASC"],
        ],
    });

// The data the public landing page needs (also used for the organizer's preview)
const buildPublicEvent = async (event) => {
    const availability = await getAvailability(event);

    return {
        id: event.id,
        name: event.name,
        slug: event.slug,
        description: event.description,
        category: event.category,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        mode: event.mode,
        venue: event.venue,
        organizerName: event.organizerName,
        contactEmail: event.contactEmail,
        contactPhone: event.contactPhone,
        bannerUrl: event.bannerUrl,
        logoUrl: event.logoUrl,
        images: event.images || [],
        videoUrl: event.videoUrl,
        status: event.status,
        landingPage: event.landingPage,
        formFields: event.formFields.map((field) => ({
            id: field.id,
            label: field.label,
            type: field.type,
            required: field.required,
            options: field.options,
            validation: field.validation || {},
        })),
        ticketCategories: availability.ticketCategories,
        registration: {
            ...getRegistrationStatus(event, availability),
            seatsRemaining: availability.seatsRemaining,
            startDate: event.registrationStart,
            endDate: event.registrationEnd,
        },
    };
};

module.exports = { findEventWithDetails, buildPublicEvent };
