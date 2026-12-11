const multer = require("multer");
const { IMAGE_ERROR, DOCUMENT_ERROR } = require("./upload");

// Unknown /api/... URL
const notFound = (req, res) => {
    res.status(404).json({ message: "Route not found." });
};

// Every error in the app ends up here, so the browser always gets the same JSON shape:
// { message: "...", errors: { fieldName: "..." } }
const errorHandler = (err, req, res, next) => {
    let status = err.statusCode || 500;
    let message = err.message;

    if (err instanceof multer.MulterError) {
        status = 400;
        message = err.code === "LIMIT_FILE_SIZE" ? "Image is too large. Maximum size is 2 MB." : err.message;
    } else if (err.message === IMAGE_ERROR || err.message === DOCUMENT_ERROR) {
        status = 400;
    } else if (err.type === "entity.parse.failed") {
        status = 400;
        message = "Invalid JSON in request.";
    } else if (status === 500) {
        console.error(err);
        message = "Something went wrong on the server.";
    }

    res.status(status).json({ message, errors: err.errors || {} });
};

module.exports = { notFound, errorHandler };
