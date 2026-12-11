const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const uploadFolder = path.join(__dirname, "../../uploads");

const IMAGE_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const DOCUMENT_TYPES = { ...IMAGE_TYPES, "application/pdf": ".pdf" };

// Builds an uploader that accepts only the given file types (2 MB max).
// We choose the file extension ourselves from the mime type (never trust the original file name).
const createUploader = (allowedTypes, errorMessage) =>
    multer({
        storage: multer.diskStorage({
            destination: uploadFolder,
            filename: (req, file, callback) => {
                callback(null, crypto.randomBytes(12).toString("hex") + allowedTypes[file.mimetype]);
            },
        }),
        limits: { fileSize: 2 * 1024 * 1024 },
        fileFilter: (req, file, callback) => {
            if (allowedTypes[file.mimetype]) return callback(null, true);
            callback(new Error(errorMessage));
        },
    });

const IMAGE_ERROR = "Only JPG, PNG, WEBP or GIF images are allowed.";
const DOCUMENT_ERROR = "Only images (JPG, PNG, WEBP, GIF) or PDF files are allowed.";

const upload = createUploader(IMAGE_TYPES, IMAGE_ERROR); // organizers: logos and banners
const uploadDocument = createUploader(DOCUMENT_TYPES, DOCUMENT_ERROR); // participants: file-upload form fields

// Used when validation fails after a file was already saved
const removeUploadedFile = (file) => {
    if (file) fs.unlink(file.path, () => {});
};

module.exports = { upload, uploadDocument, removeUploadedFile, uploadFolder, IMAGE_ERROR, DOCUMENT_ERROR };
