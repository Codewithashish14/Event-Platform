// Creates a demo organization with one published event, so you can try the app quickly.
// Run:  npm run seed
const bcrypt = require("bcryptjs");
const sequelize = require("./db");
const { Organization, Event, TicketCategory, FormField, Registration } = require("./models");
const { createDefaultFormFields } = require("./utils/formFieldRules");
const { createDefaultLandingPage } = require("./utils/landingPage");
const createRegistrationCode = require("./utils/registrationCode");

const DEMO_EMAIL = "demo@techclub.com";
const DEMO_PASSWORD = "Demo@1234";

const seed = async () => {
    await sequelize.sync();

    if (await Organization.findOne({ where: { email: DEMO_EMAIL } })) {
        console.log("Demo data already exists. Login with", DEMO_EMAIL, "/", DEMO_PASSWORD);
        return;
    }

    const organization = await Organization.create({
        name: "Demo Tech Club",
        email: DEMO_EMAIL,
        phone: "9876543210",
        description: "A demo organization for testing the platform.",
        passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
    });

    // Date 30 days from now
    const date = new Date();
    date.setDate(date.getDate() + 30);
    const dateText = date.toISOString().slice(0, 10);

    const eventData = {
        name: "TechFest 2027",
        description: "Two days of talks, workshops and a hackathon for students and professionals.",
        category: "Conference",
        date: dateText,
        startTime: "09:30",
        endTime: "17:00",
        mode: "offline",
        venue: "Main Auditorium, UIET Hoshiarpur",
        organizerName: "Demo Tech Club",
        contactEmail: DEMO_EMAIL,
        contactPhone: "9876543210",
    };

    const landingPage = createDefaultLandingPage(eventData);
    landingPage.tagline = "Learn. Build. Connect.";
    landingPage.sections.splice(1, 0, {
        type: "schedule",
        title: "Event Schedule",
        content: {
            items: [
                { time: "09:30", title: "Registration & Welcome", description: "Collect your badge." },
                { time: "10:30", title: "Keynote", description: "The future of web development." },
                { time: "14:00", title: "Hands-on Workshops", description: "Pick one track." },
            ],
        },
    });

    const event = await Event.create({
        ...eventData,
        organizationId: organization.id,
        slug: "techfest-2027",
        status: "published",
        maxRegistrations: 200,
        landingPage,
    });

    const [general, student] = await TicketCategory.bulkCreate([
        { eventId: event.id, name: "General", quantity: 100 },
        { eventId: event.id, name: "Student Pass", quantity: 100 },
    ]);

    await FormField.bulkCreate([
        ...createDefaultFormFields(),
        { label: "College / University", type: "text", required: false, options: [], position: 3 },
        { label: "Year of Study", type: "dropdown", required: false, options: ["1st", "2nd", "3rd", "4th"], position: 4 },
    ].map((field) => ({ ...field, eventId: event.id })));

    await Registration.bulkCreate([
        { name: "Asha Verma", ticket: general },
        { name: "Rohit Sharma", ticket: student },
    ].map((person, index) => ({
        eventId: event.id,
        ticketCategoryId: person.ticket.id,
        registrationCode: createRegistrationCode(),
        fullName: person.name,
        email: `person${index + 1}@example.com`,
        phone: "9876500000",
        answers: [
            { label: "Full Name", value: person.name },
            { label: "Email", value: `person${index + 1}@example.com` },
        ],
    })));

    console.log("Demo data created.");
    console.log("Login ->", DEMO_EMAIL, "/", DEMO_PASSWORD);
    console.log("Public page -> /event/techfest-2027");
};

seed()
    .catch((error) => console.error(error))
    .finally(() => sequelize.close());
