const fs = require("fs");
const path = require("path");
const sequelize = require("../src/db");
const { FormField } = require("../src/models");
const { addMissingColumns } = require("../src/utils/migrate");
const { app, request, registerOrganization, createEvent, publishEvent, eventBody, buildAnswers, registerParticipant } = require("./helpers");

const TINY_PDF = Buffer.from("%PDF-1.1\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
let token;
let event; // event details (organizer view)
let publicEvent;
const savedFiles = [];
const auth = () => ({ Authorization: `Bearer ${token}` });

const saveFields = (fields) => request(app).put(`/api/events/${event.id}/form-fields`).set(auth()).send({ fields });
const baseFields = [
    { label: "Full Name", type: "text", systemKey: "fullName" },
    { label: "Email", type: "email", systemKey: "email" },
];
const loadPublic = async () => (publicEvent = (await request(app).get(`/api/public/events/${event.slug}`)).body.event);
const register = (extra = {}, email = "a@test.com") =>
    registerParticipant(publicEvent, {
        ticketCategoryId: publicEvent.ticketCategories[0].id,
        answers: { ...buildAnswers(publicEvent, { email }), ...extra },
    });
const fieldId = (label) => publicEvent.formFields.find((field) => field.label === label).id;

beforeAll(async () => {
    await sequelize.sync({ force: true });
    token = await registerOrganization();
    event = await createEvent(token, {
        images: ["/uploads/aaa.jpg", "javascript:alert(1)", "https://example.com/b.png"],
        videoUrl: "https://www.youtube.com/watch?v=abc123",
    });
    await publishEvent(token, event.id);
});
afterAll(async () => {
    savedFiles.forEach((url) => fs.unlinkSync(path.join(__dirname, "../uploads", path.basename(url))));
    await sequelize.close();
});

describe("event gallery and promo video", () => {
    it("saves safe image links and the video link, and adds gallery and video sections", () => {
        expect(event.images).toEqual(["/uploads/aaa.jpg", "https://example.com/b.png"]);
        expect(event.videoUrl).toBe("https://www.youtube.com/watch?v=abc123");
        expect(event.landingPage.sections.map((section) => section.type)).toEqual(expect.arrayContaining(["gallery", "video"]));
    });

    it("rejects a video link that is not a web link", async () => {
        const response = await request(app).post("/api/events").set(auth()).send(eventBody({ videoUrl: "javascript:alert(1)" }));
        expect(response.status).toBe(400);
        expect(response.body.errors.videoUrl).toBeDefined();
    });

    it("shows them on the public page", async () => {
        await loadPublic();
        expect(publicEvent.images).toHaveLength(2);
        expect(publicEvent.videoUrl).toMatch(/youtube/);
    });
});

describe("landing page templates", () => {
    it("keeps a known template and falls back to classic for an unknown one", async () => {
        const modern = await request(app).put(`/api/events/${event.id}/landing-page`).set(auth()).send({ template: "modern", sections: [] });
        const unknown = await request(app).put(`/api/events/${event.id}/landing-page`).set(auth()).send({ template: "hacked", sections: [] });

        expect(modern.body.landingPage.template).toBe("modern");
        expect(unknown.body.landingPage.template).toBe("classic");
    });
});

describe("custom validation rules", () => {
    beforeAll(async () => {
        const response = await saveFields([
            ...baseFields,
            { label: "About you", type: "text", validation: { minLength: 5, maxLength: 10 } },
            { label: "Age", type: "number", validation: { min: 18, max: 60 } },
        ]);
        expect(response.status).toBe(200);
        await loadPublic();
    });

    it("exposes the rules to the public form", () => {
        expect(publicEvent.formFields.find((field) => field.label === "Age").validation).toEqual({ min: 18, max: 60 });
    });

    it("enforces text length on the server", async () => {
        const tooShort = await register({ [fieldId("About you")]: "abc" }, "short@test.com");
        const tooLong = await register({ [fieldId("About you")]: "this is much too long" }, "long@test.com");

        expect(tooShort.body.errors[fieldId("About you")]).toMatch(/at least 5/);
        expect(tooLong.body.errors[fieldId("About you")]).toMatch(/at most 10/);
    });

    it("enforces the number range on the server", async () => {
        const young = await register({ [fieldId("Age")]: "12" }, "young@test.com");
        const old = await register({ [fieldId("Age")]: "99" }, "old@test.com");
        const ok = await register({ [fieldId("Age")]: "25", [fieldId("About you")]: "hello you" }, "ok@test.com");

        expect(young.body.errors[fieldId("Age")]).toMatch(/at least 18/);
        expect(old.body.errors[fieldId("Age")]).toMatch(/at most 60/);
        expect(ok.status).toBe(201);
    });

    it("rejects a minimum bigger than the maximum", async () => {
        const response = await saveFields([...baseFields, { label: "Age", type: "number", validation: { min: 50, max: 10 } }]);
        expect(response.status).toBe(400);
    });
});

describe("file upload form field", () => {
    let uploadedUrl;

    beforeAll(async () => {
        await saveFields([...baseFields, { label: "Resume", type: "file", required: true }]);
        await loadPublic();
    });

    it("lets a visitor upload a PDF, and rejects other file types", async () => {
        const pdf = await request(app).post("/api/public/uploads").attach("file", TINY_PDF, { filename: "cv.pdf", contentType: "application/pdf" });
        const exe = await request(app).post("/api/public/uploads").attach("file", Buffer.from("MZ"), { filename: "a.exe", contentType: "application/x-msdownload" });

        expect(pdf.status).toBe(201);
        expect(pdf.body.url).toMatch(/\.pdf$/);
        expect(exe.status).toBe(400);
        uploadedUrl = pdf.body.url;
        savedFiles.push(uploadedUrl);
    });

    it("requires the file, and accepts only files from our uploads folder", async () => {
        const missing = await register({}, "nofile@test.com");
        const fake = await register({ [fieldId("Resume")]: "https://evil.com/x.pdf" }, "fake@test.com");
        const good = await register({ [fieldId("Resume")]: uploadedUrl }, "file@test.com");

        expect(missing.status).toBe(400);
        expect(fake.status).toBe(400);
        expect(good.status).toBe(201);
    });

    it("gives the organizer a full link to the file in the CSV export", async () => {
        const response = await request(app).get(`/api/events/${event.id}/registrations/export`).set(auth());
        expect(response.text).toMatch(/http:\/\/127\.0\.0\.1:\d+\/uploads\/[a-f0-9]+\.pdf/);
    });
});

describe("ticket with QR code", () => {
    it("returns a QR image on the confirmation data and a PDF ticket download", async () => {
        const created = await register({ [fieldId("Resume")]: savedFiles[0] }, "ticket@test.com");
        const code = created.body.registrationCode;

        const confirmation = await request(app).get(`/api/public/registrations/${code}`);
        const ticket = await request(app).get(`/api/public/registrations/${code}/ticket`).buffer().parse((res, callback) => {
            const chunks = [];
            res.on("data", (chunk) => chunks.push(chunk));
            res.on("end", () => callback(null, Buffer.concat(chunks)));
        });

        expect(confirmation.body.registration.qrDataUrl).toMatch(/^data:image\/png;base64,/);
        expect(ticket.status).toBe(200);
        expect(ticket.headers["content-type"]).toBe("application/pdf");
        expect(ticket.headers["content-disposition"]).toMatch(/ticket-REG-/);
        expect(ticket.body.slice(0, 4).toString()).toBe("%PDF");
    });

    it("returns 404 for an unknown registration ID", async () => {
        const response = await request(app).get("/api/public/registrations/REG-NOPE0000/ticket");
        expect(response.status).toBe(404);
    });
});

describe("registrations over time", () => {
    it("returns one entry per day up to today", async () => {
        const response = await request(app).get(`/api/events/${event.id}/stats`).set(auth());
        const days = response.body.registrationsOverTime;

        expect(days.length).toBeGreaterThan(0);
        expect(days[days.length - 1].count).toBeGreaterThan(0);
        expect(days.reduce((sum, day) => sum + day.count, 0)).toBe(response.body.totalRegistrations);
    });

    it("returns an empty list when nobody has registered", async () => {
        const empty = await createEvent(token, { name: "Empty Event" });
        const response = await request(app).get(`/api/events/${empty.id}/stats`).set(auth());
        expect(response.body.registrationsOverTime).toEqual([]);
    });
});

describe("older databases", () => {
    it("adds new columns to an existing table without losing data", async () => {
        await sequelize.getQueryInterface().removeColumn("FormFields", "validation");
        expect(await sequelize.getQueryInterface().describeTable("FormFields")).not.toHaveProperty("validation");

        await addMissingColumns();

        expect(await sequelize.getQueryInterface().describeTable("FormFields")).toHaveProperty("validation");
        expect(await FormField.count()).toBeGreaterThan(0);
    });
});
