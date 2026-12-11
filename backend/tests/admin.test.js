const bcrypt = require("bcryptjs");
const sequelize = require("../src/db");
const { Admin } = require("../src/models");
const { app, request, registerOrganization, createEvent, publishEvent, buildAnswers, registerParticipant } = require("./helpers");

let adminToken;
let orgToken;
let event;

const asAdmin = () => ({ Authorization: `Bearer ${adminToken}` });
const asOrg = () => ({ Authorization: `Bearer ${orgToken}` });

beforeAll(async () => {
    await sequelize.sync({ force: true });
    await Admin.create({ name: "Admin", email: "admin@test.com", passwordHash: await bcrypt.hash("Admin@1234", 10) });

    const login = await request(app).post("/api/admin/login").send({ email: "admin@test.com", password: "Admin@1234" });
    adminToken = login.body.token;

    orgToken = await registerOrganization({ email: "org@test.com" });
    event = await createEvent(orgToken);
    await publishEvent(orgToken, event.id);

    const publicEvent = (await request(app).get(`/api/public/events/${event.slug}`)).body.event;
    await registerParticipant(publicEvent, { ticketCategoryId: publicEvent.ticketCategories[0].id, answers: buildAnswers(publicEvent) });
});
afterAll(() => sequelize.close());

describe("admin login", () => {
    it("rejects a wrong password", async () => {
        const response = await request(app).post("/api/admin/login").send({ email: "admin@test.com", password: "nope" });
        expect(response.status).toBe(401);
    });

    it("keeps organization tokens out of admin routes, and admin tokens out of organization routes", async () => {
        const asOrganization = await request(app).get("/api/admin/overview").set(asOrg());
        const adminOnOrgRoute = await request(app).get("/api/dashboard").set(asAdmin());
        const noToken = await request(app).get("/api/admin/overview");

        expect(asOrganization.status).toBe(401);
        expect(adminOnOrgRoute.status).toBe(401);
        expect(noToken.status).toBe(401);
    });
});

describe("platform overview", () => {
    it("shows totals across all organizations", async () => {
        const response = await request(app).get("/api/admin/overview").set(asAdmin());

        expect(response.body).toEqual({ totalOrganizations: 1, activeOrganizations: 1, totalEvents: 1, publishedEvents: 1, totalRegistrations: 1 });
    });

    it("lists all organizations and all events with counts", async () => {
        const organizations = await request(app).get("/api/admin/organizations").set(asAdmin());
        const events = await request(app).get("/api/admin/events").set(asAdmin());

        expect(organizations.body.organizations[0]).toMatchObject({ email: "org@test.com", eventCount: 1, registrationCount: 1, isActive: true });
        expect(organizations.body.organizations[0].passwordHash).toBeUndefined();
        expect(events.body.events[0]).toMatchObject({ name: "TechFest 2027", registrationCount: 1, takenDown: false });
        expect(events.body.events[0].organization.name).toBeDefined();
    });
});

describe("taking down events", () => {
    it("hides a taken down event from the public and blocks publishing it again", async () => {
        const down = await request(app).patch(`/api/admin/events/${event.id}/takedown`).set(asAdmin()).send({ takenDown: true, reason: "Spam" });
        const publicPage = await request(app).get(`/api/public/events/${event.slug}`);
        const publish = await publishEvent(orgToken, event.id);
        const ownerView = await request(app).get(`/api/events/${event.id}`).set(asOrg());

        expect(down.status).toBe(200);
        expect(publicPage.status).toBe(404);
        expect(publish.status).toBe(400);
        expect(ownerView.body.event.takenDown).toBe(true);
        expect(ownerView.body.event.takedownReason).toBe("Spam");
    });

    it("shows the event again after it is restored", async () => {
        await request(app).patch(`/api/admin/events/${event.id}/takedown`).set(asAdmin()).send({ takenDown: false });
        const publicPage = await request(app).get(`/api/public/events/${event.slug}`);

        expect(publicPage.status).toBe(200);
    });
});

describe("deactivating organizations", () => {
    it("blocks login, blocks old tokens and hides public pages. Reactivating restores everything", async () => {
        const organization = (await request(app).get("/api/admin/organizations").set(asAdmin())).body.organizations[0];
        await request(app).patch(`/api/admin/organizations/${organization.id}/status`).set(asAdmin()).send({ isActive: false });

        const login = await request(app).post("/api/auth/login").send({ email: "org@test.com", password: "password123" });
        const oldToken = await request(app).get("/api/dashboard").set(asOrg());
        const publicPage = await request(app).get(`/api/public/events/${event.slug}`);

        expect(login.status).toBe(403);
        expect(oldToken.status).toBe(403);
        expect(publicPage.status).toBe(404);

        await request(app).patch(`/api/admin/organizations/${organization.id}/status`).set(asAdmin()).send({ isActive: true });
        const again = await request(app).get("/api/dashboard").set(asOrg());
        expect(again.status).toBe(200);
    });

    it("validates the request body", async () => {
        const response = await request(app).patch("/api/admin/organizations/1/status").set(asAdmin()).send({ isActive: "no" });
        expect(response.status).toBe(400);
    });
});
