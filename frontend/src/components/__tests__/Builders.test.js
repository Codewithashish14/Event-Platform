import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route, Outlet } from "react-router";
import "@testing-library/jest-dom";
import LandingPageEditor from "../LandingPageEditor";
import FormBuilder from "../FormBuilder";
import TicketSettings from "../TicketSettings";
import EventForm from "../EventForm";
import publicEvent from "../mocks/publicEvent.json";

// The editors read the event from the router (useOutletContext), so we wrap them like EventManage does
const event = {
    ...publicEvent,
    id: 1,
    maxRegistrations: null,
    registrationStart: null,
    registrationEnd: null,
    formFields: [
        { id: 1, label: "Full Name", type: "text", required: true, options: [], systemKey: "fullName" },
        { id: 2, label: "Email", type: "email", required: true, options: [], systemKey: "email" },
    ],
    ticketCategories: [{ id: 10, name: "General", quantity: 100 }],
};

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

const mockApi = (data = {}) => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data) }));
};

const sentBody = () => JSON.parse(global.fetch.mock.calls[0][1].body);

describe("Landing page editor", () => {
    it("Should move a section down and save the new order", async () => {
        mockApi({ landingPage: event.landingPage });
        renderEditor(LandingPageEditor);

        fireEvent.click(screen.getByRole("button", { name: "Move About the Event down" }));
        fireEvent.click(screen.getByRole("button", { name: "Save page" }));

        await waitFor(() => expect(screen.getByText("Landing page saved.")).toBeInTheDocument());
        expect(sentBody().sections.map((section) => section.type)).toEqual(["schedule", "about", "faqs", "speakers"]);
    });

    it("Should add a new section from the list", () => {
        renderEditor(LandingPageEditor);

        fireEvent.change(screen.getByLabelText("Section to add"), { target: { value: "sponsors" } });
        fireEvent.click(screen.getByRole("button", { name: "+ Add section" }));

        expect(screen.getByLabelText("Section heading", { selector: "#title-sponsors" })).toHaveValue("Sponsors");
    });

    it("Should remove a section", () => {
        renderEditor(LandingPageEditor);

        fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);

        expect(screen.queryByRole("button", { name: "Drag About the Event" })).not.toBeInTheDocument();
    });
});

describe("Form builder", () => {
    it("Should add a ready-made field and send it to the server", async () => {
        mockApi({ formFields: [] });
        renderEditor(FormBuilder);

        fireEvent.change(screen.getByLabelText("Field to add"), { target: { value: "Gender" } });
        fireEvent.click(screen.getByRole("button", { name: "+ Add field" }));
        fireEvent.click(screen.getByRole("button", { name: "Save form" }));

        await waitFor(() => expect(screen.getByText("Registration form saved.")).toBeInTheDocument());
        const gender = sentBody().fields[2];
        expect(gender.label).toBe("Gender");
        expect(gender.options).toEqual(["Male", "Female", "Other", "Prefer not to say"]);
    });

    it("Should not allow removing Full Name", () => {
        renderEditor(FormBuilder);

        expect(screen.getAllByRole("button", { name: "Remove" })[0]).toBeDisabled();
    });

    it("Should ask for a label when a custom field is empty", () => {
        mockApi();
        renderEditor(FormBuilder);

        fireEvent.click(screen.getByRole("button", { name: "+ Add field" }));
        fireEvent.click(screen.getByRole("button", { name: "Save form" }));

        expect(screen.getByText("Every field needs a label.")).toBeInTheDocument();
        expect(global.fetch).not.toHaveBeenCalled();
    });
});

describe("Ticket settings", () => {
    it("Should add a category and save", async () => {
        mockApi({});
        renderEditor(TicketSettings);

        fireEvent.click(screen.getByRole("button", { name: "+ Add category" }));
        fireEvent.change(screen.getByLabelText("Name", { selector: "#ticket-name-1" }), { target: { value: "VIP" } });
        fireEvent.click(screen.getByRole("button", { name: "Save tickets" }));

        await waitFor(() => expect(screen.getByText("Ticket settings saved.")).toBeInTheDocument());
        expect(sentBody().categories).toEqual([
            { id: 10, name: "General", quantity: 100 },
            { name: "VIP", quantity: 10 },
        ]);
    });
});

describe("Event form (step by step)", () => {
    it("Should not go to the next step until the current step is valid", () => {
        render(<EventForm initialValues={{}} onSubmit={jest.fn()} submitLabel="Create Event" stepByStep />);

        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByText("Event name must be at least 3 characters.")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Event name"), { target: { value: "My Event" } });
        fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Meetup" } });
        fireEvent.click(screen.getByRole("button", { name: "Next" }));

        expect(screen.getByLabelText("Date")).toBeInTheDocument();
    });
});
