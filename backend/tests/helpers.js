const request = require("supertest");
const app = require("../src/app");

let counter = 0;

// Creates a new organization and returns its login token
const registerOrganization = async (overrides = {}) => {
    counter++;
    const response = await request(app)
        .post("/api/auth/register")
        .field("name", overrides.name || `Test Org ${counter}`)
        .field("email", overrides.email || `org${counter}@test.com`)
        .field("phone", "9876543210")
        .field("password", "password123");
    return response.body.token;
};

const futureDate = (days = 30) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
};

const eventBody = (overrides = {}) => ({
    name: "TechFest 2027",
    description: "A big tech festival",
    category: "Conference",
    date: futureDate(),
    startTime: "09:00",
    endTime: "17:00",
    mode: "offline",
    venue: "Main Auditorium",
    organizerName: "Tech Club",
    contactEmail: "club@test.com",
    contactPhone: "9876543210",
    ...overrides,
});

const createEvent = async (token, overrides = {}) => {
    const response = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(eventBody(overrides));
    return response.body.event;
};

const publishEvent = (token, eventId) =>
    request(app).patch(`/api/events/${eventId}/status`).set("Authorization", `Bearer ${token}`).send({ action: "publish" });

// Builds the "answers" object for a public registration from the event's form fields
const buildAnswers = (event, { name = "Ravi Kumar", email = "ravi@test.com", phone = "9876500000" } = {}) => {
    const answers = {};
    for (const field of event.formFields) {
        if (field.label === "Full Name") answers[field.id] = name;
        if (field.label === "Email") answers[field.id] = email;
        if (field.label === "Phone") answers[field.id] = phone;
    }
    return answers;
};

const registerParticipant = (event, body) =>
    request(app).post(`/api/public/events/${event.slug}/register`).send(body);

module.exports = { app, request, registerOrganization, createEvent, publishEvent, eventBody, futureDate, buildAnswers, registerParticipant };
