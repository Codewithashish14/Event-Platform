import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route, Outlet } from "react-router";
import { Provider } from "react-redux";
import "@testing-library/jest-dom";
import appStore from "../../utils/appStore";
import { loginAdmin } from "../../utils/adminSlice";
import LandingPageView from "../LandingPageView";
import RegistrationForm from "../RegistrationForm";
import RegistrationsChart from "../RegistrationsChart";
import RegistrationConfirmation from "../RegistrationConfirmation";
import LandingPageEditor from "../LandingPageEditor";
import FormBuilder from "../FormBuilder";
import AdminLogin from "../AdminLogin";
import AdminDashboard from "../AdminDashboard";
import publicEvent from "../mocks/publicEvent.json";
import { getVideoEmbedUrl } from "../../utils/formatters";
import { validateAnswers } from "../../utils/validateForm";

const mockFetch = (handlers) => {
    global.fetch = jest.fn((url, options = {}) => {
        const key = `${options.method || "GET"} ${url.replace("http://localhost:5000", "")}`;
        const body = handlers[key] ?? {};
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
    });
};

const withTemplate = (template, extra = {}) => ({
    ...publicEvent,
    ...extra,
    landingPage: { ...publicEvent.landingPage, template },
});

const renderPage = (event) =>
    render(
        <MemoryRouter>
            <LandingPageView event={event} />
        </MemoryRouter>
    );

describe("landing page templates", () => {
    it.each(["classic", "modern", "minimal"])("Should render the %s template with its sections and form", (template) => {
        renderPage(withTemplate(template));

        expect(screen.getByRole("heading", { level: 1, name: "Welcome to TechFest" })).toBeInTheDocument();
        expect(screen.getByText("Keynote")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /register now/i })).toBeInTheDocument();
        expect(screen.getByText("Free food")).toBeInTheDocument();
    });

    it("Should link the top menu only to sections that have content", () => {
        renderPage(publicEvent);

        expect(screen.getByRole("link", { name: "Event Schedule" })).toHaveAttribute("href", "#section-schedule");
        expect(screen.queryByRole("link", { name: "Speakers / Guests" })).not.toBeInTheDocument();
    });

    it("Should show gallery images and the promo video from the event details", () => {
        const sections = [
            ...publicEvent.landingPage.sections,
            { type: "gallery", title: "Gallery", content: {} },
            { type: "video", title: "Promo Video", content: {} },
        ];
        const event = {
            ...publicEvent,
            images: ["https://example.com/a.jpg", "https://example.com/b.jpg"],
            videoUrl: "https://www.youtube.com/watch?v=abc123xyz",
            landingPage: { ...publicEvent.landingPage, sections },
        };
        renderPage(event);

        expect(screen.getAllByAltText(/Event photo/)).toHaveLength(2);
        expect(screen.getByTitle("Event promo video")).toHaveAttribute("src", "https://www.youtube.com/embed/abc123xyz");
    });

    it("Should turn YouTube and Vimeo links into embed links and ignore others", () => {
        expect(getVideoEmbedUrl("https://youtu.be/abc123xyz")).toBe("https://www.youtube.com/embed/abc123xyz");
        expect(getVideoEmbedUrl("https://vimeo.com/123456")).toBe("https://player.vimeo.com/video/123456");
        expect(getVideoEmbedUrl("https://example.com/video.mp4")).toBe("");
    });
});

describe("registration form extras", () => {
    const fileEvent = {
        ...publicEvent,
        formFields: [
            ...publicEvent.formFields.slice(0, 2),
            { id: 5, label: "Resume", type: "file", required: true, options: [], validation: {} },
            { id: 6, label: "Age", type: "number", required: false, options: [], validation: { min: 18, max: 60 } },
        ],
    };

    it("Should upload a file right away and keep its address as the answer", async () => {
        mockFetch({ "POST /api/public/uploads": { url: "/uploads/abc123.pdf" } });
        render(
            <MemoryRouter>
                <RegistrationForm event={fileEvent} />
            </MemoryRouter>
        );

        const file = new File(["%PDF-1.1"], "cv.pdf", { type: "application/pdf" });
        fireEvent.change(screen.getByLabelText(/Resume/), { target: { files: [file] } });

        expect(await screen.findByText("File uploaded.")).toBeInTheDocument();
    });

    it("Should check the number range set by the organizer", () => {
        const errors = validateAnswers(fileEvent.formFields, { 1: "A", 2: "a@b.com", 5: "/uploads/x.pdf", 6: "12" });

        expect(errors[6]).toBe("Age must be at least 18.");
    });
});

describe("registrations chart", () => {
    it("Should draw one bar per day", () => {
        render(<RegistrationsChart data={[{ date: "2027-01-01", count: 2 }, { date: "2027-01-02", count: 0 }, { date: "2027-01-03", count: 5 }]} />);

        expect(screen.getByRole("img", { name: "Registrations per day, 7 in total" })).toBeInTheDocument();
        expect(screen.getByTitle("3 Jan 2027: 5")).toBeInTheDocument();
    });

    it("Should show a message when there are no registrations", () => {
        render(<RegistrationsChart data={[]} />);

        expect(screen.getByText(/after the first registration/)).toBeInTheDocument();
    });
});

describe("ticket confirmation", () => {
    it("Should show the QR code and a PDF download link", async () => {
        mockFetch({
            "GET /api/public/registrations/REG-ABCD2345": {
                registration: {
                    registrationCode: "REG-ABCD2345",
                    fullName: "Ravi Kumar",
                    email: "ravi@test.com",
                    ticketName: "Student Pass",
                    qrDataUrl: "data:image/png;base64,AAAA",
                    event: { name: "TechFest 2027", slug: "techfest-2027", date: "2027-03-15", startTime: "09:30", endTime: "17:00", mode: "offline", venue: "Main Auditorium" },
                },
            },
        });
        render(
            <MemoryRouter initialEntries={["/event/techfest-2027/confirmation/REG-ABCD2345"]}>
                <Routes>
                    <Route path="/event/:slug/confirmation/:code" element={<RegistrationConfirmation />} />
                </Routes>
            </MemoryRouter>
        );

        expect(await screen.findByAltText("Ticket QR code")).toHaveAttribute("src", "data:image/png;base64,AAAA");
        expect(screen.getByRole("link", { name: /download ticket/i })).toHaveAttribute("href", "http://localhost:5000/api/public/registrations/REG-ABCD2345/ticket");
    });
});

describe("drag and drop", () => {
    const event = { ...publicEvent, id: 1, formFields: publicEvent.formFields.slice(0, 2), ticketCategories: [] };
    const renderEditor = (Editor) =>
        render(
            <MemoryRouter>
                <Routes>
                    <Route element={<Outlet context={{ event, reloadEvent: jest.fn() }} />}>
                        <Route path="/" element={<Editor />} />
                    </Route>
                </Routes>
            </MemoryRouter>
        );

    it("Should reorder landing page sections by dragging", async () => {
        mockFetch({ "PUT /api/events/1/landing-page": { landingPage: event.landingPage } });
        renderEditor(LandingPageEditor);

        // drag "About the Event" (first) and drop it on "FAQs" (third)
        const handle = screen.getByRole("button", { name: "Drag About the Event" });
        const target = screen.getByRole("button", { name: "Drag FAQs" }).closest("section");
        fireEvent.dragStart(handle, { dataTransfer: { setData: jest.fn() } });
        fireEvent.dragOver(target);
        fireEvent.drop(target);
        fireEvent.click(screen.getByRole("button", { name: "Save page" }));

        await waitFor(() => expect(screen.getByText("Landing page saved.")).toBeInTheDocument());
        const saved = JSON.parse(global.fetch.mock.calls[0][1].body);
        expect(saved.sections.map((section) => section.type)).toEqual(["schedule", "faqs", "about", "speakers"]);
    });

    it("Should save the chosen template", async () => {
        mockFetch({ "PUT /api/events/1/landing-page": { landingPage: event.landingPage } });
        renderEditor(LandingPageEditor);

        fireEvent.click(screen.getByLabelText(/Modern/));
        fireEvent.click(screen.getByRole("button", { name: "Save page" }));

        await waitFor(() => expect(global.fetch).toHaveBeenCalled());
        expect(JSON.parse(global.fetch.mock.calls[0][1].body).template).toBe("modern");
    });

    it("Should reorder form fields by dragging and send validation rules", async () => {
        mockFetch({ "PUT /api/events/1/form-fields": { formFields: [] } });
        renderEditor(FormBuilder);

        fireEvent.change(screen.getByLabelText("Field to add"), { target: { value: "Age" } });
        fireEvent.click(screen.getByRole("button", { name: "+ Add field" }));
        fireEvent.change(screen.getByLabelText("Smallest allowed number (optional)"), { target: { value: "18" } });

        const handle = screen.getByRole("button", { name: "Drag Age" });
        const target = screen.getByRole("button", { name: "Drag Full Name" }).closest("div.bg-white");
        fireEvent.dragStart(handle, { dataTransfer: { setData: jest.fn() } });
        fireEvent.drop(target);
        fireEvent.click(screen.getByRole("button", { name: "Save form" }));

        await waitFor(() => expect(global.fetch).toHaveBeenCalled());
        const fields = JSON.parse(global.fetch.mock.calls[0][1].body).fields;
        expect(fields.map((field) => field.label)).toEqual(["Age", "Full Name", "Email"]);
        expect(fields[0].validation.min).toBe("18");
    });
});

describe("admin panel", () => {
    const renderWithStore = (startPath = "/admin/login") =>
        render(
            <Provider store={appStore}>
                <MemoryRouter initialEntries={[startPath]}>
                    <Routes>
                        <Route path="/admin/login" element={<AdminLogin />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                    </Routes>
                </MemoryRouter>
            </Provider>
        );

    it("Should log in the admin and show platform totals, organizations and events", async () => {
        mockFetch({
            "POST /api/admin/login": { token: "admin-token", admin: { id: 1, name: "Admin", email: "admin@test.com" } },
            "GET /api/admin/overview": { totalOrganizations: 3, activeOrganizations: 2, totalEvents: 5, publishedEvents: 4, totalRegistrations: 42 },
            "GET /api/admin/organizations": { organizations: [{ id: 1, name: "Tech Club", email: "club@test.com", isActive: true, eventCount: 2, registrationCount: 10 }] },
            "GET /api/admin/events": { events: [{ id: 7, name: "TechFest", slug: "techfest", date: "2027-03-15", status: "published", takenDown: false, organization: { name: "Tech Club" }, registrationCount: 10 }] },
        });
        renderWithStore();

        fireEvent.change(screen.getByLabelText("Email"), { target: { value: "admin@test.com" } });
        fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Admin@1234" } });
        fireEvent.click(screen.getByRole("button", { name: "Login" }));

        expect(await screen.findByText("EventPlatform Admin")).toBeInTheDocument();
        expect(await screen.findByText("42")).toBeInTheDocument();
        expect(await screen.findByText("Tech Club", { selector: "td" })).toBeInTheDocument();
        expect(localStorage.getItem("adminToken")).toBe("admin-token");

        fireEvent.click(screen.getByRole("button", { name: "All events" }));
        const row = (await screen.findByText("TechFest")).closest("tr");
        expect(within(row).getByRole("button", { name: "Take down" })).toBeInTheDocument();
    });

    it("Should deactivate an organization after confirming", async () => {
        window.confirm = jest.fn(() => true);
        mockFetch({
            "GET /api/admin/overview": { totalOrganizations: 1, activeOrganizations: 1, totalEvents: 0, publishedEvents: 0, totalRegistrations: 0 },
            "GET /api/admin/organizations": { organizations: [{ id: 1, name: "Tech Club", email: "club@test.com", isActive: true, eventCount: 0, registrationCount: 0 }] },
            "GET /api/admin/events": { events: [] },
            "PATCH /api/admin/organizations/1/status": { organization: {} },
        });
        appStore.dispatch(loginAdmin({ token: "admin-token", admin: { email: "admin@test.com" } }));
        renderWithStore("/admin");

        fireEvent.click(await screen.findByRole("button", { name: "Deactivate" }));

        await waitFor(() => {
            const patch = global.fetch.mock.calls.find(([url, options]) => options?.method === "PATCH" && url.endsWith("/api/admin/organizations/1/status"));
            expect(JSON.parse(patch[1].body)).toEqual({ isActive: false });
        });
        expect(await screen.findByText("Tech Club is now deactivated.")).toBeInTheDocument();
    });
});
