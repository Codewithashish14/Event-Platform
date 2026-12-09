const { fn, col } = require("sequelize");
const { TicketCategory, Registration } = require("../models");
const { todayString } = require("./dates");

// Works out how many seats are left for every ticket category of an event.
const getAvailability = async (event, transaction) => {
    const categories = await TicketCategory.findAll({
        where: { eventId: event.id },
        order: [["id", "ASC"]],
        transaction,
    });

    // [{ ticketCategoryId: 1, count: 4 }, ...]
    const counts = await Registration.findAll({
        where: { eventId: event.id },
        attributes: ["ticketCategoryId", [fn("COUNT", col("id")), "count"]],
        group: ["ticketCategoryId"],
        raw: true,
        transaction,
    });

    const totalRegistered = counts.reduce((sum, row) => sum + Number(row.count), 0);

    // Seats left for the whole event (null = no event limit)
    const eventSeatsLeft =
        event.maxRegistrations === null || event.maxRegistrations === undefined
            ? null
            : Math.max(event.maxRegistrations - totalRegistered, 0);

    const ticketCategories = categories.map((category) => {
        const row = counts.find((item) => item.ticketCategoryId === category.id);
        const registered = row ? Number(row.count) : 0;
        const categorySeatsLeft = Math.max(category.quantity - registered, 0);

        // A category can never have more seats than the event itself
        const remaining = eventSeatsLeft === null ? categorySeatsLeft : Math.min(categorySeatsLeft, eventSeatsLeft);

        return { id: category.id, name: category.name, quantity: category.quantity, registered, remaining };
    });

    const seatsRemaining = ticketCategories.reduce((sum, category) => sum + category.remaining, 0);

    return {
        ticketCategories,
        totalRegistered,
        seatsRemaining: eventSeatsLeft === null ? seatsRemaining : Math.min(seatsRemaining, eventSeatsLeft),
    };
};

// Decides if people can register right now. Returns { isOpen, message }
const getRegistrationStatus = (event, availability) => {
    const today = todayString();

    if (event.status === "cancelled") {
        return { isOpen: false, message: "This event has been cancelled." };
    }
    if (event.registrationsClosed) {
        return { isOpen: false, message: "Registrations are closed by the organizer." };
    }
    if (event.registrationStart && today < event.registrationStart) {
        return { isOpen: false, message: `Registrations open on ${event.registrationStart}.` };
    }
    if (event.registrationEnd && today > event.registrationEnd) {
        return { isOpen: false, message: "The registration period has ended." };
    }
    if (availability.seatsRemaining <= 0) {
        return { isOpen: false, message: "Sorry, all seats are taken." };
    }

    return { isOpen: true, message: "" };
};

module.exports = { getAvailability, getRegistrationStatus };
