// Address of the backend API. Change this when you deploy the backend.
export const API_URL = "http://localhost:5000";

export const EVENT_CATEGORIES = [
    "Conference",
    "Workshop",
    "Meetup",
    "Webinar",
    "Hackathon",
    "Cultural",
    "Sports",
    "Other",
];

export const EMPTY_EVENT = {
    name: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    mode: "offline",
    venue: "",
    organizerName: "",
    contactEmail: "",
    contactPhone: "",
    bannerUrl: "",
    logoUrl: "",
    images: [],
    videoUrl: "",
};

export const FIELD_TYPES = [
    { value: "text", label: "Short text" },
    { value: "textarea", label: "Long text" },
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone" },
    { value: "number", label: "Number" },
    { value: "dropdown", label: "Dropdown" },
    { value: "radio", label: "Radio buttons" },
    { value: "checkbox", label: "Checkboxes" },
    { value: "date", label: "Date" },
    { value: "file", label: "File upload" },
];

export const CHOICE_TYPES = ["dropdown", "radio", "checkbox"];

// Ready-made questions the organizer can add with one click
export const FIELD_PRESETS = [
    { label: "College / University", type: "text" },
    { label: "Course / Branch", type: "text" },
    { label: "Year of Study", type: "dropdown", options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Other"] },
    { label: "Company", type: "text" },
    { label: "Designation", type: "text" },
    { label: "Age", type: "number" },
    { label: "Gender", type: "radio", options: ["Male", "Female", "Other", "Prefer not to say"] },
    { label: "Address", type: "textarea" },
];

export const FONT_OPTIONS = [
    { label: "Arial", value: "Arial, sans-serif" },
    { label: "Georgia", value: "Georgia, serif" },
    { label: "Verdana", value: "Verdana, sans-serif" },
    { label: "Trebuchet", value: "'Trebuchet MS', sans-serif" },
    { label: "Courier", value: "'Courier New', monospace" },
];

export const SECTION_TITLES = {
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

export const TEMPLATES = [
    { value: "classic", label: "Classic", description: "Full-width banner with centered title." },
    { value: "modern", label: "Modern", description: "Split header and card-style sections." },
    { value: "minimal", label: "Minimal", description: "Clean, text-first and left aligned." },
];

export const STATUS_LABELS = {
    draft: "Draft",
    published: "Published",
    unpublished: "Unpublished",
    cancelled: "Cancelled",
};
