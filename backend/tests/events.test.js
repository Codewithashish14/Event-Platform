const sequelize = require("../src/db");
require("../src/models");
const { app, request, registerOrganization, createEvent, publishEvent, eventBody, futureDate } = require("./helpers");

let tokenA;
let tokenB;
let eventA;

beforeAll(async () => {
    await sequelize.sync({ force: true });
    tokenA = await registerOrganization();
    tokenB = await registerOrganization();
    eventA = await createEvent(tokenA);
});
afterAll(() => sequelize.close());

describe("event creation", () => {
    it("creates a draft event with a readable slug, default tickets and default form", () => {
        expect(eventA.status).toBe("draft");
        expect(eventA.slug).toBe("techfest-2027");
        expect(eventA.ticketCategories).toHaveLength(1);
        expect(eventA.formFields.map((field) => field.label)).toEqual(["Full Name", "Email", "Phone"]);
        expect(eventA.landingPage.sections.length).toBeGreaterThan(0);
    });

    it("creates a different slug when the name is used again", async () => {
        const second = await createEvent(tokenA);
        expect(second.slug).toBe("techfest-2027-2");
    });

    it("validates event details on the server", async () => {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${tokenA}`)
            .send(eventBody({ name: "ab", date: "2020-01-01", endTime: "08:00", contactEmail: "bad" }));

        expect(response.status).toBe(400);
        expect(Object.keys(response.body.errors).sort()).toEqual(["contactEmail", "date", "endTime", "name"]);
    });
});

describe("access control between organizations", () => {
    it("lets an organization see only its own events", async () => {
        const listA = await request(app).get("/api/events").set("Authorization", `Bearer ${tokenA}`);
        const listB = await request(app).get("/api/events").set("Authorization", `Bearer ${tokenB}`);

        expect(listA.body.events.length).toBeGreaterThan(0);
        expect(listB.body.events).toHaveLength(0);
    });

    it.each([
        ["get", "get", "/api/events/ID"],
        ["put", "put", "/api/events/ID"],
        ["delete", "delete", "/api/events/ID"],
        ["status", "patch", "/api/events/ID/status"],
        ["landing page", "put", "/api/events/ID/landing-page"],
        ["form fields", "put", "/api/events/ID/form-fields"],
        ["tickets", "put", "/api/events/ID/tickets"],
        ["participants", "get", "/api/events/ID/registrations"],
        ["export", "get", "/api/events/ID/registrations/export"],
        ["stats", "get", "/api/events/ID/stats"],
        ["preview", "get", "/api/events/ID/preview"],
    ])("returns 404 when another organization tries to use the event (%s)", async (name, method, url) => {
        const response = await request(app)[method](url.replace("ID", eventA.id)).set("Authorization", `Bearer ${tokenB}`).send({});

        expect(response.status).toBe(404);
    });

    it("did not change or delete the event after those attempts", async () => {
        const response = await request(app).get(`/api/events/${eventA.id}`).set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);
        expect(response.body.event.status).toBe("draft");
    });
});

describe("publishing", () => {
    it("hides a draft from the public, then shows it after publishing", async () => {
        const before = await request(app).get(`/api/public/events/${eventA.slug}`);
        expect(before.status).toBe(404);

        const publish = await publishEvent(tokenA, eventA.id);
        expect(publish.body.event.status).toBe("published");

        const after = await request(app).get(`/api/public/events/${eventA.slug}`);
        expect(after.status).toBe(200);
        expect(after.body.event.registration.isOpen).toBe(true);
        expect(after.body.event.registration.seatsRemaining).toBe(100);
    });

    it("hides the event again after unpublishing", async () => {
        await request(app).patch(`/api/events/${eventA.id}/status`).set("Authorization", `Bearer ${tokenA}`).send({ action: "unpublish" });
        const response = await request(app).get(`/api/public/events/${eventA.slug}`);

        expect(response.status).toBe(404);
    });

    it("lets the organizer preview an unpublished event", async () => {
        const response = await request(app).get(`/api/events/${eventA.id}/preview`).set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);
        expect(response.body.event.name).toBe("TechFest 2027");
    });

    it("does not allow a cancelled event to be published", async () => {
        const event = await createEvent(tokenA, { name: "Cancel Me" });
        await request(app).patch(`/api/events/${event.id}/status`).set("Authorization", `Bearer ${tokenA}`).send({ action: "cancel" });
        const response = await publishEvent(tokenA, event.id);

        expect(response.status).toBe(400);
    });
});

describe("editing and deleting", () => {
    it("updates the event details", async () => {
        const response = await request(app)
            .put(`/api/events/${eventA.id}`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send(eventBody({ venue: "New Hall", date: futureDate(60) }));

        expect(response.status).toBe(200);
        expect(response.body.event.venue).toBe("New Hall");
        expect(response.body.event.slug).toBe("techfest-2027");
    });

    it("deletes the event", async () => {
        const event = await createEvent(tokenA, { name: "Delete Me" });
        const response = await request(app).delete(`/api/events/${event.id}`).set("Authorization", `Bearer ${tokenA}`);
        const check = await request(app).get(`/api/events/${event.id}`).set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);
        expect(check.status).toBe(404);
    });
});

describe("dashboard", () => {
    it("shows totals and upcoming events", async () => {
        const response = await request(app).get("/api/dashboard").set("Authorization", `Bearer ${tokenA}`);

        expect(response.status).toBe(200);
        expect(response.body.stats.totalEvents).toBeGreaterThan(0);
        expect(response.body.upcomingEvents.length).toBeGreaterThan(0);
    });

    it("works for an organization with no events", async () => {
        const token = await registerOrganization();
        const response = await request(app).get("/api/dashboard").set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.stats).toEqual({ totalEvents: 0, activeEvents: 0, totalRegistrations: 0 });
    });
});
