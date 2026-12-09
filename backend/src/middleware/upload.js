const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const uploadFolder = path.join(__dirname, "../../uploads");

// We choose the file extension ourselves from the mime type (never trust the original file name)
const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };

const upload = multer({
    storage: multer.diskStorage({
        destination: uploadFolder,
        filename: (req, file, callback) => {
            callback(null, crypto.randomBytes(12).toString("hex") + EXTENSIONS[file.mimetype]);
        },
    }),
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter: (req, file, callback) => {
        if (EXTENSIONS[file.mimetype]) return callback(null, true);
        callback(new Error("Only JPG, PNG, WEBP or GIF images are allowed."));
    },
});

// Used when validation fails after a file was already saved
const removeUploadedFile = (file) => {
    if (file) fs.unlink(file.path, () => {});
};

module.exports = { upload, removeUploadedFile, uploadFolder };
