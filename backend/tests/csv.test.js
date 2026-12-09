const { toCsv } = require("../src/utils/csv");

it("wraps cells that contain commas or quotes", () => {
    expect(toCsv([["a,b", 'say "hi"']])).toBe('"a,b","say ""hi"""');
});

it("blocks spreadsheet formulas but keeps phone numbers", () => {
    expect(toCsv([["=SUM(A1)", "+91 98765", "@cmd"]])).toBe("'=SUM(A1),+91 98765,'@cmd");
});
