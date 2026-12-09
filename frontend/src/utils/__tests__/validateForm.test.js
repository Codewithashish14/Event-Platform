import { isEmail, isPhone, validateAnswers, validateEventForm } from "../validateForm";

it("Should check email and phone formats", () => {
    expect(isEmail("a@b.com")).toBe(true);
    expect(isEmail("a@b")).toBe(false);
    expect(isPhone("+91 98765-43210")).toBe(true);
    expect(isPhone("12345")).toBe(false);
});

it("Should require fields marked as required", () => {
    const fields = [
        { id: 1, label: "Name", type: "text", required: true },
        { id: 2, label: "Age", type: "number", required: false },
    ];

    expect(validateAnswers(fields, {})).toEqual({ 1: "Name is required." });
    expect(validateAnswers(fields, { 1: "Ravi", 2: "abc" })[2]).toMatch(/must be a number/);
    expect(validateAnswers(fields, { 1: "Ravi" })).toEqual({});
});

it("Should check that the end time is after the start time", () => {
    const values = { name: "Tech", category: "Meetup", date: "2027-01-01", startTime: "10:00", endTime: "09:00", venue: "Hall", organizerName: "Me", contactEmail: "a@b.com", contactPhone: "" };

    expect(validateEventForm(values).endTime).toMatch(/after the start/);
});
