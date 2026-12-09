// All settings come from the .env file, so no secret is written in the code.
require("dotenv").config();

const config = {
    port: process.env.PORT || 5000,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: "7d",
    clientUrl: process.env.CLIENT_URL || "http://localhost:1234",
    databaseFile: process.env.DATABASE_FILE || "./database.sqlite",
    smtp: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
        from: process.env.EMAIL_FROM || "Event Platform <no-reply@eventplatform.com>",
    },
};

if (!config.jwtSecret) {
    throw new Error("JWT_SECRET is missing. Copy .env.example to .env and set a value.");
}

module.exports = config;
