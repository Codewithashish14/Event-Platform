const { cleanText, cleanUrl } = require("./validators");

const SECTION_TITLES = {
    about: "About the Event",
    schedule: "Event Schedule",
    speakers: "Speakers / Guests",
    sponsors: "Sponsors",
    venue: "Venue Details",
    faqs: "FAQs",
    contact: "Contact Information",
    gallery: "Gallery",
    video: "Promo Video",
};

// Gallery and video sections show the images / video link saved in the event details
const TEMPLATES = ["classic", "modern", "minimal"];

// System fonts only, so nothing extra has to be downloaded
const FONTS = [
    "Arial, sans-serif",
    "Georgia, serif",
    "Verdana, sans-serif",
    "'Trebuchet MS', sans-serif",
    "'Courier New', monospace",
];

const DEFAULT_THEME = {
    primaryColor: "#4f46e5",
    backgroundColor: "#ffffff",
    textColor: "#1f2937",
    fontFamily: FONTS[0],
};

// The page every new event starts with
const createDefaultLandingPage = (event) => ({
    template: "classic",
    heading: event.name,
    tagline: "",
    bannerUrl: "", // empty = use the event banner
    theme: { ...DEFAULT_THEME },
    sections: [
        { type: "about", title: SECTION_TITLES.about, content: { text: event.description || "", highlights: [] } },
        { type: "venue", title: SECTION_TITLES.venue, content: { text: "" } },
        {
            type: "contact",
            title: SECTION_TITLES.contact,
            content: { text: "", email: event.contactEmail, phone: event.contactPhone || "" },
        },
        ...(event.images && event.images.length > 0 ? [{ type: "gallery", title: SECTION_TITLES.gallery, content: {} }] : []),
        ...(event.videoUrl ? [{ type: "video", title: SECTION_TITLES.video, content: {} }] : []),
    ],
});

const cleanColor = (value, fallback) => (/^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback);

const cleanList = (items, maxItems, cleanItem) =>
    (Array.isArray(items) ? items : []).slice(0, maxItems).map(cleanItem);

// Cleans ONE section. Returns null if the section type is unknown.
const cleanSection = (section) => {
    if (!section || !SECTION_TITLES[section.type]) return null;

    const content = section.content || {};
    const cleaned = {
        type: section.type,
        title: cleanText(section.title, 100) || SECTION_TITLES[section.type],
        content: {},
    };

    if (section.type === "about") {
        cleaned.content = {
            text: cleanText(content.text, 5000),
            highlights: cleanList(content.highlights, 20, (item) => cleanText(item, 200)).filter(Boolean),
        };
    }
    if (section.type === "schedule") {
        cleaned.content.items = cleanList(content.items, 50, (item) => ({
            time: cleanText(item?.time, 50),
            title: cleanText(item?.title, 150),
            description: cleanText(item?.description, 500),
        }));
    }
    if (section.type === "speakers") {
        cleaned.content.items = cleanList(content.items, 30, (item) => ({
            name: cleanText(item?.name, 100),
            role: cleanText(item?.role, 150),
            bio: cleanText(item?.bio, 500),
            imageUrl: cleanUrl(item?.imageUrl),
        }));
    }
    if (section.type === "sponsors") {
        cleaned.content.items = cleanList(content.items, 30, (item) => ({
            name: cleanText(item?.name, 100),
            imageUrl: cleanUrl(item?.imageUrl),
            link: cleanUrl(item?.link),
        }));
    }
    if (section.type === "faqs") {
        cleaned.content.items = cleanList(content.items, 30, (item) => ({
            question: cleanText(item?.question, 200),
            answer: cleanText(item?.answer, 1000),
        }));
    }
    if (section.type === "venue") {
        cleaned.content = { text: cleanText(content.text, 2000) };
    }
    if (section.type === "contact") {
        cleaned.content = {
            text: cleanText(content.text, 1000),
            email: cleanText(content.email, 150),
            phone: cleanText(content.phone, 30),
        };
    }

    return cleaned;
};

// Cleans the whole landing page coming from the browser before we save it
const sanitizeLandingPage = (input) => {
    const page = input || {};
    const theme = page.theme || {};

    // Each section type can be added only once
    const usedTypes = new Set();
    const sections = [];
    for (const section of Array.isArray(page.sections) ? page.sections.slice(0, 20) : []) {
        const cleaned = cleanSection(section);
        if (cleaned && !usedTypes.has(cleaned.type)) {
            usedTypes.add(cleaned.type);
            sections.push(cleaned);
        }
    }

    return {
        template: TEMPLATES.includes(page.template) ? page.template : "classic",
        heading: cleanText(page.heading, 150),
        tagline: cleanText(page.tagline, 300),
        bannerUrl: cleanUrl(page.bannerUrl),
        theme: {
            primaryColor: cleanColor(theme.primaryColor, DEFAULT_THEME.primaryColor),
            backgroundColor: cleanColor(theme.backgroundColor, DEFAULT_THEME.backgroundColor),
            textColor: cleanColor(theme.textColor, DEFAULT_THEME.textColor),
            fontFamily: FONTS.includes(theme.fontFamily) ? theme.fontFamily : DEFAULT_THEME.fontFamily,
        },
        sections,
    };
};

module.exports = { TEMPLATES, SECTION_TITLES, FONTS, createDefaultLandingPage, sanitizeLandingPage };
