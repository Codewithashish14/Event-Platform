const QRCode = require("qrcode");
const PDFDocument = require("pdfkit");

// The QR code contains the registration ID. At the gate, scan it and search the ID in Participants.
const createQrDataUrl = (text) => QRCode.toDataURL(text, { width: 300, margin: 1 });
const createQrBuffer = (text) => QRCode.toBuffer(text, { width: 300, margin: 1 });

// Draws a one-page PDF ticket and sends it to the browser
const sendTicketPdf = async (res, { registration, event, ticketName }) => {
    const qrImage = await createQrBuffer(registration.registrationCode);
    const doc = new PDFDocument({ size: [420, 600], margin: 0 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="ticket-${registration.registrationCode}.pdf"`);
    doc.pipe(res);

    // Coloured top band with the event name
    doc.rect(0, 0, 420, 130).fill("#4f46e5");
    doc.fillColor("#c7d2fe").fontSize(11).text("EVENT TICKET", 30, 30);
    doc.fillColor("#ffffff").fontSize(24).text(event.name, 30, 52, { width: 360 });

    // Details
    const details = [
        ["Name", registration.fullName],
        ["Ticket", ticketName],
        ["Date", `${event.date}`],
        ["Time", `${event.startTime} - ${event.endTime}`],
        [event.mode === "online" ? "Online" : "Venue", event.venue],
    ];
    let y = 160;
    for (const [label, value] of details) {
        doc.fillColor("#6b7280").fontSize(9).text(label.toUpperCase(), 30, y);
        doc.fillColor("#111827").fontSize(14).text(String(value), 30, y + 12, { width: 360 });
        y += 46;
    }

    // Dashed cut line, QR code and registration ID
    doc.moveTo(20, 405).lineTo(400, 405).dash(4, { space: 4 }).strokeColor("#9ca3af").stroke().undash();
    doc.image(qrImage, 30, 425, { width: 130 });
    doc.fillColor("#6b7280").fontSize(9).text("REGISTRATION ID", 185, 460);
    doc.fillColor("#111827").fontSize(18).text(registration.registrationCode, 185, 475);
    doc.fillColor("#6b7280").fontSize(9).text("Show this QR code at the entrance.", 185, 505, { width: 200 });

    doc.end();
};

module.exports = { createQrDataUrl, sendTicketPdf };
