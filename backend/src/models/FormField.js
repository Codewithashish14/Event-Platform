const { DataTypes } = require("sequelize");
const sequelize = require("../db");

// One row = one question in the registration form of an event
const FormField = sequelize.define("FormField", {
    eventId: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING, allowNull: false },
    // text | textarea | email | phone | number | dropdown | radio | checkbox | date | file
    type: { type: DataTypes.STRING, allowNull: false },
    required: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    options: { type: DataTypes.JSON, defaultValue: [] }, // for dropdown, radio, checkbox
    // Optional rules: { minLength, maxLength } for text, { min, max } for numbers
    validation: { type: DataTypes.JSON },
    position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // fullName | email | phone -> these answers are also copied into Registration columns
    systemKey: { type: DataTypes.STRING },
});

module.exports = FormField;
