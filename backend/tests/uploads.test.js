const fs = require("fs");
const path = require("path");
const sequelize = require("../src/db");
require("../src/models");
const { app, request, registerOrganization } = require("./helpers");

// Smallest possible valid PNG image
const TINY_PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64"
);

const savedFiles = [];

beforeAll(() => sequelize.sync({ force: true }));
afterAll(async () => {
    savedFiles.forEach((url) => fs.unlinkSync(path.join(__dirname, "../uploads", path.basename(url))));
    await sequelize.close();
});

it("saves an image uploaded by a logged-in organization", async () => {
    const token = await registerOrganization();
    const response = await request(app)
        .post("/api/uploads")
        .set("Authorization", `Bearer ${token}`)
        .attach("image", TINY_PNG, { filename: "photo.png", contentType: "image/png" });

    expect(response.status).toBe(201);
    expect(response.body.url).toMatch(/^\/uploads\/[a-f0-9]+\.png$/);
    savedFiles.push(response.body.url);

    const file = await request(app).get(response.body.url);
    expect(file.status).toBe(200);
});

it("rejects files that are not images", async () => {
    const token = await registerOrganization();
    const response = await request(app)
        .post("/api/uploads")
        .set("Authorization", `Bearer ${token}`)
        .attach("image", Buffer.from("<script>alert(1)</script>"), { filename: "bad.svg", contentType: "image/svg+xml" });

    expect(response.status).toBe(400);
});

it("does not allow uploads without logging in", async () => {
    const response = await request(app).post("/api/uploads").attach("image", TINY_PNG, { filename: "a.png", contentType: "image/png" });

    expect(response.status).toBe(401);
});

it("saves the logo during sign-up", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .field("name", "Logo Org")
        .field("email", "logo@test.com")
        .field("phone", "9876543210")
        .field("password", "password123")
        .attach("logo", TINY_PNG, { filename: "logo.png", contentType: "image/png" });

    expect(response.status).toBe(201);
    expect(response.body.organization.logoUrl).toMatch(/^\/uploads\//);
    savedFiles.push(response.body.organization.logoUrl);
});
