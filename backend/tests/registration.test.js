const sequelize = require("../src/db");
require("../src/models");
const {
    app, request, registerOrganization, createEvent, publishEvent, buildAnswers, registerParticipant,
} = require("./helpers");

let token;
let event; // public version of the event (formFields and ticketCategories)
const auth = () => ({ Authorization: `Bearer ${token}` });

const loadPublicEvent = async (slug) => (await request(app).get(`/api/public/events/${slug}`)).body.event;
const saveTickets = (eventId, body) => request(app).put(`/api/events/${eventId}/tickets`).set(auth()).send(body);

beforeAll(async () => {
    await sequelize.sync({ force: true });
    token = await registerOrganization();
    const created = await createEvent(token);
    await saveTickets(created.id, {
        maxRegistrations: 3,
        categories: [
            { name: "General", quantity: 2 },
            { name: "VIP", quantity: 5 },
        ],
    });
    await publishEvent(token, created.id);
    event = await loadPublicEvent(created.slug);
    event.rawId = created.id;
});
afterAll(() => sequelize.close());

it("registers a participant and returns a unique registration ID", async () => {
    const response = await registerParticipant(event, {
        ticketCategoryId: event.ticketCategories[0].id,
        answers: buildAnswers(event),
    });

    expect(response.status).toBe(201);
    expect(response.body.registrationCode).toMatch(/^REG-[A-Z0-9]{8}$/);

    const confirmation = await request(app).get(`/api/public/registrations/${response.body.registrationCode}`);
    expect(confirmation.body.registration.fullName).toBe("Ravi Kumar");
    expect(confirmation.body.registration.ticketName).toBe("General");
});

it("shows the remaining seats on the public page", async () => {
    const fresh = await loadPublicEvent(event.slug);

    expect(fresh.registration.seatsRemaining).toBe(2);
    expect(fresh.ticketCategories.find((ticket) => ticket.name === "General").remaining).toBe(1);
});

it("does not allow the same email twice", async () => {
    const response = await registerParticipant(event, {
        ticketCategoryId: event.ticketCategories[0].id,
        answers: buildAnswers(event),
    });

    expect(response.status).toBe(400);
    expect(response.body.errors.email).toBeDefined();
});

it("validates required fields, email and phone on the server", async () => {
    const response = await registerParticipant(event, {
        ticketCategoryId: event.ticketCategories[1].id,
        answers: buildAnswers(event, { name: "", email: "bad-email", phone: "abc" }),
    });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.errors)).toHaveLength(3);
});

it("rejects a ticket category from another event", async () => {
    const response = await registerParticipant(event, { ticketCategoryId: 99999, answers: buildAnswers(event, { email: "x@test.com" }) });

    expect(response.status).toBe(400);
});

it("stops when a ticket category is sold out", async () => {
    const generalId = event.ticketCategories[0].id;
    const second = await registerParticipant(event, { ticketCategoryId: generalId, answers: buildAnswers(event, { email: "two@test.com" }) });
    const third = await registerParticipant(event, { ticketCategoryId: generalId, answers: buildAnswers(event, { email: "three@test.com" }) });

    expect(second.status).toBe(201);
    expect(third.status).toBe(400);
    expect(third.body.message).toMatch(/sold out/);
});

it("stops when the event limit is reached even if another category has seats", async () => {
    const vipId = event.ticketCategories[1].id;
    const last = await registerParticipant(event, { ticketCategoryId: vipId, answers: buildAnswers(event, { email: "vip1@test.com" }) });
    const tooMany = await registerParticipant(event, { ticketCategoryId: vipId, answers: buildAnswers(event, { email: "vip2@test.com" }) });
    const publicPage = await loadPublicEvent(event.slug);

    expect(last.status).toBe(201);
    expect(tooMany.status).toBe(400);
    expect(publicPage.registration.isOpen).toBe(false);
    expect(publicPage.registration.message).toMatch(/seats are taken/);
});

it("does not allow lowering the limit below the people already registered", async () => {
    const response = await saveTickets(event.rawId, { maxRegistrations: 1, categories: event.ticketCategories });

    expect(response.status).toBe(400);
    expect(response.body.errors.maxRegistrations).toBeDefined();
});

it("does not allow removing a ticket category that has registrations", async () => {
    const response = await saveTickets(event.rawId, { maxRegistrations: 10, categories: [event.ticketCategories[1]] });

    expect(response.status).toBe(400);
    expect(response.body.errors.categories).toMatch(/cannot be removed/);
});

describe("closing registrations", () => {
    it("stops registration when the organizer closes it, and starts again when reopened", async () => {
        await saveTickets(event.rawId, { maxRegistrations: 10, categories: event.ticketCategories });
        const vipId = event.ticketCategories[1].id;
        const statusUrl = `/api/events/${event.rawId}/status`;

        await request(app).patch(statusUrl).set(auth()).send({ action: "close-registrations" });
        const closed = await registerParticipant(event, { ticketCategoryId: vipId, answers: buildAnswers(event, { email: "late@test.com" }) });

        await request(app).patch(statusUrl).set(auth()).send({ action: "open-registrations" });
        const reopened = await registerParticipant(event, { ticketCategoryId: vipId, answers: buildAnswers(event, { email: "late@test.com" }) });

        expect(closed.status).toBe(400);
        expect(closed.body.message).toMatch(/closed by the organizer/);
        expect(reopened.status).toBe(201);
    });

    it("stops registration after the registration end date", async () => {
        await saveTickets(event.rawId, { maxRegistrations: 10, registrationEnd: "2020-01-01", categories: event.ticketCategories });
        const response = await registerParticipant(event, {
            ticketCategoryId: event.ticketCategories[1].id,
            answers: buildAnswers(event, { email: "ended@test.com" }),
        });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/period has ended/);

        await saveTickets(event.rawId, { maxRegistrations: 10, categories: event.ticketCategories });
    });
});

describe("participant management", () => {
    const list = (query = "") => request(app).get(`/api/events/${event.rawId}/registrations${query}`).set(auth());

    it("lists participants with full details", async () => {
        const response = await list();

        expect(response.status).toBe(200);
        expect(response.body.registrations.length).toBeGreaterThanOrEqual(4);
        expect(response.body.registrations[0].answers[0].label).toBeDefined();
    });

    it("searches by name, email and phone", async () => {
        const byEmail = await list("?search=two@test");
        const byPhone = await list("?search=9876500000");
        const byName = await list("?search=nobody-with-this-name");

        expect(byEmail.body.registrations).toHaveLength(1);
        expect(byPhone.body.registrations.length).toBeGreaterThan(1);
        expect(byName.body.registrations).toHaveLength(0);
    });

    it("filters by ticket category and by date", async () => {
        const vip = await list(`?ticketCategoryId=${event.ticketCategories[1].id}`);
        const futureOnly = await list("?from=2999-01-01");
        const today = require("../src/utils/dates").todayString();
        const todayOnly = await list(`?from=${today}&to=${today}`);

        expect(vip.body.registrations.every((item) => item.ticketCategory.name === "VIP")).toBe(true);
        expect(futureOnly.body.registrations).toHaveLength(0);
        expect(todayOnly.body.registrations.length).toBeGreaterThan(0);
    });

    it("shows stats per ticket category", async () => {
        const response = await request(app).get(`/api/events/${event.rawId}/stats`).set(auth());

        expect(response.body.totalRegistrations).toBeGreaterThanOrEqual(4);
        expect(response.body.perCategory.map((item) => item.name)).toEqual(["General", "VIP"]);
    });

    it("exports participants as CSV", async () => {
        const response = await request(app).get(`/api/events/${event.rawId}/registrations/export`).set(auth());

        expect(response.status).toBe(200);
        expect(response.headers["content-type"]).toMatch(/text\/csv/);
        expect(response.text.split("\r\n")[0]).toMatch(/^Registration ID,Name,Email,Phone,Ticket,Registered At/);
        expect(response.text).toMatch(/two@test.com/);
    });
});
