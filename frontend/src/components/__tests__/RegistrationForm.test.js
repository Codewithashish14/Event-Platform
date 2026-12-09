import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import "@testing-library/jest-dom";
import RegistrationForm from "../RegistrationForm";
import publicEvent from "../mocks/publicEvent.json";

const renderForm = () =>
    render(
        <MemoryRouter>
            <Routes>
                <Route path="/" element={<RegistrationForm event={publicEvent} theme={publicEvent.landingPage.theme} />} />
                <Route path="/event/:slug/confirmation/:code" element={<h1>Confirmation page</h1>} />
            </Routes>
        </MemoryRouter>
    );

beforeEach(() => {
    global.fetch = jest.fn(() =>
        Promise.resolve({ ok: true, status: 201, json: () => Promise.resolve({ registrationCode: "REG-ABCD2345" }) })
    );
});

it("Should show errors and not call the API when required fields are empty", () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /register now/i }));

    expect(screen.getByText("Please choose a ticket.")).toBeInTheDocument();
    expect(screen.getByText("Full Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
});

it("Should show an email format error", () => {
    renderForm();
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: /register now/i }));

    expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
});

it("Should send the registration and go to the confirmation page", async () => {
    renderForm();
    fireEvent.click(screen.getByLabelText(/Student Pass/));
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: "Ravi Kumar" } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ravi@test.com" } });
    fireEvent.click(screen.getByLabelText("AI"));
    fireEvent.click(screen.getByRole("button", { name: /register now/i }));

    await waitFor(() => expect(screen.getByText("Confirmation page")).toBeInTheDocument());

    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body.ticketCategoryId).toBe(11);
    expect(body.answers).toEqual({ 1: "Ravi Kumar", 2: "ravi@test.com", 4: ["AI"] });
});

it("Should show the server error message", async () => {
    global.fetch = jest.fn(() =>
        Promise.resolve({ ok: false, status: 400, json: () => Promise.resolve({ message: "Sorry, all seats are taken.", errors: {} }) })
    );
    renderForm();
    fireEvent.click(screen.getByLabelText(/Student Pass/));
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: "Ravi" } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ravi@test.com" } });
    fireEvent.click(screen.getByRole("button", { name: /register now/i }));

    expect(await screen.findByText("Sorry, all seats are taken.")).toBeInTheDocument();
});
