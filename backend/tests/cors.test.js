const sequelize = require("../src/db");
const { app, request } = require("./helpers");

afterAll(() => sequelize.close());

const preflight = (origin) =>
    request(app)
        .options("/api/events/1/status")
        .set("Origin", origin)
        .set("Access-Control-Request-Method", "PATCH")
        .set("Access-Control-Request-Headers", "authorization,content-type");

it("allows the React app on the usual address and on other local ports", async () => {
    for (const origin of ["http://localhost:1234", "http://localhost:1235", "http://127.0.0.1:1234"]) {
        const response = await preflight(origin);
        expect(response.status).toBe(204);
        expect(response.headers["access-control-allow-origin"]).toBe(origin);
        expect(response.headers["access-control-allow-methods"]).toMatch(/PATCH/);
    }
});

it("does not allow other websites", async () => {
    const response = await preflight("https://evil.example.com");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
});

it("shows a help page at the root address instead of 'Cannot GET /'", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toMatch(/The API is running/);
});
