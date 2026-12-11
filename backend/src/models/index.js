const Organization = require("./Organization");
const Event = require("./Event");
const TicketCategory = require("./TicketCategory");
const FormField = require("./FormField");
const Registration = require("./Registration");
const Admin = require("./Admin");

// Organization 1 --- * Event
Organization.hasMany(Event, { foreignKey: "organizationId", as: "events", onDelete: "CASCADE" });
Event.belongsTo(Organization, { foreignKey: "organizationId", as: "organization" });

// Event 1 --- * TicketCategory
Event.hasMany(TicketCategory, { foreignKey: "eventId", as: "ticketCategories", onDelete: "CASCADE" });
TicketCategory.belongsTo(Event, { foreignKey: "eventId", as: "event" });

// Event 1 --- * FormField
Event.hasMany(FormField, { foreignKey: "eventId", as: "formFields", onDelete: "CASCADE" });
FormField.belongsTo(Event, { foreignKey: "eventId", as: "event" });

// Event 1 --- * Registration
Event.hasMany(Registration, { foreignKey: "eventId", as: "registrations", onDelete: "CASCADE" });
Registration.belongsTo(Event, { foreignKey: "eventId", as: "event" });

// TicketCategory 1 --- * Registration
TicketCategory.hasMany(Registration, { foreignKey: "ticketCategoryId", as: "registrations", onDelete: "CASCADE" });
Registration.belongsTo(TicketCategory, { foreignKey: "ticketCategoryId", as: "ticketCategory" });

module.exports = { Admin, Organization, Event, TicketCategory, FormField, Registration };
