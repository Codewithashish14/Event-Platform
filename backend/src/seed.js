// Creates a demo organization with one published event, so you can try the app quickly.
// Run:  npm run seed
const bcrypt = require("bcryptjs");
const sequelize = require("./db");
const { Admin, Organization, Event, TicketCategory, FormField, Registration } = require("./models");
const { createDefaultFormFields } = require("./utils/formFieldRules");
const { createDefaultLandingPage } = require("./utils/landingPage");
const createRegistrationCode = require("./utils/registrationCode");
const { addMissingColumns } = require("./utils/migrate");

const DEMO_EMAIL = "demo@techclub.com";
const DEMO_PASSWORD = "Demo@1234";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@eventplatform.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@1234";

const seed = async () => {
    await sequelize.sync();
    await addMissingColumns();

    if (!(await Admin.findOne({ where: { email: ADMIN_EMAIL } }))) {
        await Admin.create({ name: "Platform Admin", email: ADMIN_EMAIL, passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10) });
        console.log("Admin created ->", ADMIN_EMAIL, "/", ADMIN_PASSWORD);
    }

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
    landingPage.template = "modern";
    landingPage.tagline = "Learn. Build. Connect.";
    landingPage.sections[0].content.highlights = ["20+ expert speakers", "Hands-on workshops", "Free lunch and swag", "Certificates for everyone"];
    landingPage.sections.splice(
        1,
        0,
        {
            type: "schedule",
            title: "Event Schedule",
            content: {
                items: [
                    { time: "09:30 AM", title: "Registration & Welcome", description: "Collect your badge and meet the team." },
                    { time: "10:30 AM", title: "Keynote: The Future of the Web", description: "How AI is changing the way we build apps." },
                    { time: "02:00 PM", title: "Hands-on Workshops", description: "Pick one track: React, Node.js or Data." },
                    { time: "05:00 PM", title: "Closing & Prizes", description: "Hackathon results and networking." },
                ],
            },
        },
        {
            type: "speakers",
            title: "Speakers / Guests",
            content: {
                items: [
                    { name: "Asha Verma", role: "Senior Engineer, CloudWorks", bio: "Builds large scale web platforms.", imageUrl: "" },
                    { name: "Rohit Mehra", role: "Founder, DevLabs", bio: "Mentor to 200+ student developers.", imageUrl: "" },
                    { name: "Neha Kapoor", role: "Data Scientist, InsightAI", bio: "Teaches practical machine learning.", imageUrl: "" },
                ],
            },
        }
    );
    landingPage.sections.push({
        type: "faqs",
        title: "FAQs",
        content: {
            items: [
                { question: "Is the event free?", answer: "Yes, registration is completely free." },
                { question: "Do I need to bring a laptop?", answer: "Bring one for the workshops. It is optional for the talks." },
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
        { label: "Why do you want to attend?", type: "textarea", required: false, options: [], validation: { minLength: 10, maxLength: 300 }, position: 5 },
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
    console.log("Organization login ->", DEMO_EMAIL, "/", DEMO_PASSWORD);
    console.log("Public page -> /event/techfest-2027");
};

seed()
    .catch((error) => console.error(error))
    .finally(() => sequelize.close());
