const sequelize = require("../src/db");
require("../src/models");
const { app, request } = require("./helpers");

beforeAll(() => sequelize.sync({ force: true }));
afterAll(() => sequelize.close());

const signup = (overrides = {}) =>
    request(app)
        .post("/api/auth/register")
        .field("name", overrides.name ?? "Tech Club")
        .field("email", overrides.email ?? "club@test.com")
        .field("phone", overrides.phone ?? "9876543210")
        .field("password", overrides.password ?? "password123");

it("registers an organization and never returns the password hash", async () => {
    const response = await signup();

    expect(response.status).toBe(201);
    expect(response.body.token).toBeDefined();
    expect(response.body.organization.email).toBe("club@test.com");
    expect(response.body.organization.passwordHash).toBeUndefined();
});

it("does not allow the same email twice", async () => {
    const response = await signup();

    expect(response.status).toBe(400);
    expect(response.body.errors.email).toMatch(/already exists/);
});

it("validates the sign-up form on the server", async () => {
    const response = await signup({ name: "", email: "not-an-email", phone: "12", password: "short" });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.errors).sort()).toEqual(["email", "name", "password", "phone"]);
});

it("logs in with the right password and rejects a wrong one", async () => {
    const good = await request(app).post("/api/auth/login").send({ email: "club@test.com", password: "password123" });
    const bad = await request(app).post("/api/auth/login").send({ email: "club@test.com", password: "wrong-password" });

    expect(good.status).toBe(200);
    expect(good.body.token).toBeDefined();
    expect(bad.status).toBe(401);
});

it("blocks protected routes without a valid token", async () => {
    const noToken = await request(app).get("/api/dashboard");
    const badToken = await request(app).get("/api/dashboard").set("Authorization", "Bearer abc");

    expect(noToken.status).toBe(401);
    expect(badToken.status).toBe(401);
});
