import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import { Provider } from "react-redux";
import "@testing-library/jest-dom";
import appStore from "../../utils/appStore";
import Login from "../Login";

const renderLogin = () =>
    render(
        <Provider store={appStore}>
            <MemoryRouter initialEntries={["/login"]}>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
                </Routes>
            </MemoryRouter>
        </Provider>
    );

it("Should show validation errors for an empty form", () => {
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
});

it("Should show the server message for a wrong password", async () => {
    global.fetch = jest.fn(() =>
        Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({ message: "Invalid email or password." }) })
    );
    renderLogin();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
});

it("Should save the login and open the dashboard", async () => {
    global.fetch = jest.fn(() =>
        Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ token: "abc", organization: { name: "Tech Club" } }) })
    );
    renderLogin();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => expect(screen.getByText("Dashboard page")).toBeInTheDocument());
    expect(localStorage.getItem("token")).toBe("abc");
});
