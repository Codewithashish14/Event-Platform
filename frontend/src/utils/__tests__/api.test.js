import { apiRequest } from "../api";

it("Should explain clearly when the server cannot be reached", async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError("Failed to fetch")));

    await expect(apiRequest("/api/dashboard")).rejects.toThrow(/Cannot reach the server/);
});

it("Should pass the server's error message and field errors on", async () => {
    global.fetch = jest.fn(() =>
        Promise.resolve({ ok: false, status: 400, json: () => Promise.resolve({ message: "Bad data", errors: { name: "Required" } }) })
    );

    await expect(apiRequest("/api/events", { method: "POST", body: {} })).rejects.toMatchObject({ message: "Bad data", errors: { name: "Required" } });
});
