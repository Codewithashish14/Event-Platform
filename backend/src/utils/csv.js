// Makes one safe CSV cell. Wraps in quotes when needed and blocks spreadsheet formula injection.
const toCsvCell = (value) => {
    let text = value === undefined || value === null ? "" : String(value);

    // A cell starting with = or @ (or +/- followed by a letter) can run as a formula in Excel
    if (/^[=@]|^[+-][^0-9]/.test(text)) {
        text = "'" + text;
    }

    if (/[",\n\r]/.test(text)) {
        text = '"' + text.replace(/"/g, '""') + '"';
    }

    return text;
};

// rows = array of arrays. Returns the full CSV text.
const toCsv = (rows) => rows.map((row) => row.map(toCsvCell).join(",")).join("\r\n");

module.exports = { toCsv, toCsvCell };
