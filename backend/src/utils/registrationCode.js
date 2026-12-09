const crypto = require("crypto");

// No 0, O, 1, I so the code is easy to read out loud
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Example: "REG-K7P2M9XQ"
const createRegistrationCode = () => {
    let code = "";
    for (let i = 0; i < 8; i++) {
        code += LETTERS[crypto.randomInt(LETTERS.length)];
    }
    return `REG-${code}`;
};

module.exports = createRegistrationCode;
