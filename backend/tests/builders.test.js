const sequelize = require("../src/db");
require("../src/models");
const { app, request, registerOrganization, createEvent } = require("./helpers");

let token;
let event;
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
    await sequelize.sync({ force: true });
    token = await registerOrganization();
    event = await createEvent(token);
});
afterAll(() => sequelize.close());

describe("landing page", () => {
    it("saves a cleaned landing page", async () => {
        const response = await request(app)
            .put(`/api/events/${event.id}/landing-page`)
            .set(auth())
            .send({
                heading: "Welcome",
                theme: { primaryColor: "#ff0000", fontFamily: "Comic Sans", backgroundColor: "red" },
                sections: [
                    { type: "faqs", title: "Questions", content: { items: [{ question: "Free?", answer: "Yes" }] } },
                    { type: "speakers", content: { items: [{ name: "Asha", imageUrl: "javascript:alert(1)" }] } },
                    { type: "hacker-section", content: {} },
                    { type: "faqs", content: {} },
                ],
            });

        const page = response.body.landingPage;
        expect(response.status).toBe(200);
        expect(page.theme.primaryColor).toBe("#ff0000");
        expect(page.theme.fontFamily).toBe("Arial, sans-serif");
        expect(page.theme.backgroundColor).toBe("#ffffff");
        expect(page.sections.map((section) => section.type)).toEqual(["faqs", "speakers"]);
        expect(page.sections[1].content.items[0].imageUrl).toBe("");
    });
});

describe("registration form builder", () => {
    it("saves custom fields in order", async () => {
        const fields = [
            { label: "Full Name", type: "text", required: true, systemKey: "fullName" },
            { label: "Email", type: "email", required: false, systemKey: "email" },
            { label: "Year", type: "dropdown", required: true, options: ["1st", "2nd", " 2nd ", ""] },
            { label: "Interests", type: "checkbox", options: ["AI", "Web"] },
        ];
        const response = await request(app).put(`/api/events/${event.id}/form-fields`).set(auth()).send({ fields });

        expect(response.status).toBe(200);
        expect(response.body.formFields.map((field) => field.label)).toEqual(["Full Name", "Email", "Year", "Interests"]);
        expect(response.body.formFields[1].required).toBe(true); // email is always required
        expect(response.body.formFields[2].options).toEqual(["1st", "2nd"]);
    });

    it("does not allow removing Full Name or Email", async () => {
        const fields = [{ label: "Company", type: "text" }];
        const response = await request(app).put(`/api/events/${event.id}/form-fields`).set(auth()).send({ fields });

        expect(response.status).toBe(400);
        expect(response.body.errors.fields).toMatch(/cannot be removed/);
    });

    it("rejects a dropdown without options", async () => {
        const fields = [
            { label: "Full Name", type: "text", systemKey: "fullName" },
            { label: "Email", type: "email", systemKey: "email" },
            { label: "City", type: "dropdown", options: [] },
        ];
        const response = await request(app).put(`/api/events/${event.id}/form-fields`).set(auth()).send({ fields });

        expect(response.status).toBe(400);
        expect(response.body.errors["field-2"]).toMatch(/at least one option/);
    });
});

describe("ticket categories", () => {
    it("saves categories and registration rules", async () => {
        const response = await request(app)
            .put(`/api/events/${event.id}/tickets`)
            .set(auth())
            .send({
                maxRegistrations: 50,
                registrationStart: "2027-01-01",
                registrationEnd: "2027-02-01",
                categories: [
                    { name: "General", quantity: 30 },
                    { name: "VIP", quantity: 10 },
                ],
            });

        expect(response.status).toBe(200);
        expect(response.body.ticketCategories.map((ticket) => ticket.name)).toEqual(["General", "VIP"]);
        expect(response.body.maxRegistrations).toBe(50);
    });

    it("rejects bad numbers and dates", async () => {
        const response = await request(app)
            .put(`/api/events/${event.id}/tickets`)
            .set(auth())
            .send({
                maxRegistrations: -4,
                registrationStart: "2027-05-01",
                registrationEnd: "2027-04-01",
                categories: [{ name: "General", quantity: 0 }],
            });

        expect(response.status).toBe(400);
        expect(Object.keys(response.body.errors).sort()).toEqual(["category-0", "maxRegistrations", "registrationEnd"]);
    });
});
