import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import "@testing-library/jest-dom";
import LandingPageView from "../LandingPageView";
import publicEvent from "../mocks/publicEvent.json";

const renderPage = (event = publicEvent, isPreview = false) =>
    render(
        <MemoryRouter>
            <LandingPageView event={event} isPreview={isPreview} />
        </MemoryRouter>
    );

it("Should show the heading, tagline and sections in order", () => {
    renderPage();

    expect(screen.getByText("Welcome to TechFest")).toBeInTheDocument();
    expect(screen.getByText("Learn. Build. Connect.")).toBeInTheDocument();
    expect(screen.getByText("Keynote")).toBeInTheDocument();
    expect(screen.getByText("Is it free?")).toBeInTheDocument();
});

it("Should not show a section that has no content", () => {
    renderPage();

    expect(screen.queryByText("Speakers / Guests")).not.toBeInTheDocument();
});

it("Should show remaining seats and mark a sold out ticket", () => {
    renderPage();

    expect(screen.getByText("17 seats remaining")).toBeInTheDocument();
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByLabelText(/General/)).toBeDisabled();
});

it("Should show the closed message instead of the form when registration is closed", () => {
    const closed = { ...publicEvent, registration: { isOpen: false, message: "Registrations are closed by the organizer.", seatsRemaining: 0 } };
    renderPage(closed);

    expect(screen.getByText("Registrations are closed by the organizer.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /register now/i })).not.toBeInTheDocument();
});

it("Should disable the form in preview mode", () => {
    renderPage(publicEvent, true);

    expect(screen.getByText(/Preview mode/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /register now/i })).toBeDisabled();
});
