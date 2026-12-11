const { DataTypes } = require("sequelize");
const sequelize = require("../db");

// The platform owner. Admins have their own table and their own login.
const Admin = sequelize.define("Admin", {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Admin;
