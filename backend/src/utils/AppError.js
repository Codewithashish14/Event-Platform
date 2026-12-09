// An error we throw on purpose, with an HTTP status code and a friendly message.
// Example: throw new AppError(404, "Event not found");
class AppError extends Error {
    constructor(statusCode, message, errors = {}) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors; // field errors, e.g. { email: "Email is invalid" }
    }
}

module.exports = AppError;
