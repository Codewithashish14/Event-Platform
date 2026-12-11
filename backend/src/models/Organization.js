const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Organization = sequelize.define("Organization", {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING, allowNull: false },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    logoUrl: { type: DataTypes.STRING },
    description: { type: DataTypes.TEXT },
    // The platform admin can deactivate an organization
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
});

// Never send the password hash to the browser
Organization.prototype.toSafeJSON = function () {
    const { passwordHash, ...safeData } = this.toJSON();
    return safeData;
};

module.exports = Organization;
