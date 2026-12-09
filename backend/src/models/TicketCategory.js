const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const TicketCategory = sequelize.define("TicketCategory", {
    eventId: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
});

module.exports = TicketCategory;
