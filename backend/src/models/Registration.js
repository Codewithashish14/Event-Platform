const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Registration = sequelize.define("Registration", {
    eventId: { type: DataTypes.INTEGER, allowNull: false },
    ticketCategoryId: { type: DataTypes.INTEGER, allowNull: false },
    registrationCode: { type: DataTypes.STRING, allowNull: false, unique: true },

    // Copied from the form so we can search, filter and send email easily
    fullName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING },

    // Every answer: [{ label: "College", value: "UIET" }, ...]
    // The label is saved too, so old data stays readable even if the form changes later.
    answers: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
});

module.exports = Registration;
