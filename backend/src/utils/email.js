const nodemailer = require("nodemailer");
const config = require("../config");

const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

// Returns null when SMTP is not configured (then we just print the email in the terminal)
const createTransporter = () => {
    if (!config.smtp.host) return null;

    return nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.port === 465,
        auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    });
};

const sendRegistrationEmail = async ({ registration, event, ticketName }) => {
    const subject = `Registration confirmed: ${event.name}`;
    const lines = [
        `Hi ${registration.fullName},`,
        "",
        `You are registered for ${event.name}.`,
        "",
        `Registration ID: ${registration.registrationCode}`,
        `Ticket: ${ticketName}`,
        `Date: ${event.date}, ${event.startTime} - ${event.endTime}`,
        `${event.mode === "online" ? "Online" : "Venue"}: ${event.venue}`,
        "",
        "Please keep this email. You may need your Registration ID at the event.",
    ];

    const html = lines.map((line) => (line ? `<p>${escapeHtml(line)}</p>` : "")).join("");
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`\n[Email not sent - SMTP is not configured] To: ${registration.email}\n${lines.join("\n")}\n`);
        return;
    }

    await transporter.sendMail({ from: config.smtp.from, to: registration.email, subject, text: lines.join("\n"), html });
};

module.exports = { sendRegistrationEmail };
