import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import "@testing-library/jest-dom";
import EventForm from "../EventForm";
import FilePicker from "../FilePicker";
import EventOverview from "../EventOverview";
import { Routes, Route, Outlet } from "react-router";
import publicEvent from "../mocks/publicEvent.json";

describe("event creation steps", () => {
    it("Should not show errors on the last step right after clicking Next", () => {
        render(<EventForm initialValues={{}} onSubmit={jest.fn()} submitLabel="Create Event" stepByStep />);

        fireEvent.change(screen.getByLabelText("Event name"), { target: { value: "My Event" } });
        fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Meetup" } });
        fireEvent.click(screen.getByRole("button", { name: "Next" }));

        fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2027-05-01" } });
        fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "10:00" } });
        fireEvent.change(screen.getByLabelText("End time"), { target: { value: "12:00" } });
        fireEvent.change(screen.getByLabelText("Venue / location"), { target: { value: "Hall" } });
        fireEvent.click(screen.getByRole("button", { name: "Next" }));

        // We are on step 3 now, and nothing was submitted yet
        expect(screen.getByLabelText("Organizer name")).toBeInTheDocument();
        expect(screen.queryByText("Organizer name is required.")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Create Event" })).toBeInTheDocument();
    });
});

describe("file picker button", () => {
    it("Should look like a button and show the chosen file name", () => {
        const onChange = jest.fn();
        render(<FilePicker label="Event banner" buttonText="Choose image" fileName="banner.png" onChange={onChange} />);

        expect(screen.getByText("Choose image")).toBeInTheDocument();
        expect(screen.getByText("banner.png")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Event banner"), { target: { files: [new File(["x"], "a.png", { type: "image/png" })] } });
        expect(onChange).toHaveBeenCalled();
    });

    it("Should say when no file is chosen", () => {
        render(<FilePicker label="Logo" onChange={jest.fn()} />);
        expect(screen.getByText("No file chosen")).toBeInTheDocument();
    });
});

describe("public page buttons on the event overview", () => {
    const event = { ...publicEvent, id: 1, status: "published", registrationsClosed: false };
    const renderOverview = (eventData) => {
        global.fetch = jest.fn(() =>
            Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ totalRegistrations: 0, seatsRemaining: 10, maxRegistrations: null, perCategory: [], registrationsOverTime: [] }) })
        );
        return render(
            <MemoryRouter>
                <Routes>
                    <Route element={<Outlet context={{ event: eventData, reloadEvent: jest.fn() }} />}>
                        <Route path="/" element={<EventOverview />} />
                    </Route>
                </Routes>
            </MemoryRouter>
        );
    };

    it("Should have a View public page button that opens the public address", async () => {
        renderOverview(event);

        const button = await screen.findByRole("link", { name: /view public page/i });
        expect(button).toHaveAttribute("href", `${window.location.origin}/event/techfest-2027`);
        expect(button).toHaveAttribute("target", "_blank");
    });

    it("Should copy the link even when the browser blocks the clipboard", async () => {
        Object.assign(navigator, { clipboard: { writeText: jest.fn(() => Promise.reject(new Error("denied"))) } });
        document.execCommand = jest.fn(() => true);
        renderOverview(event);

        fireEvent.click(await screen.findByRole("button", { name: "Copy public link" }));

        expect(await screen.findByText("Public link copied.")).toBeInTheDocument();
        expect(document.execCommand).toHaveBeenCalledWith("copy");
    });

    it("Should not show the public page button for a draft event", async () => {
        renderOverview({ ...event, status: "draft" });

        expect(await screen.findByRole("button", { name: "Publish event" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /view public page/i })).not.toBeInTheDocument();
    });
});
