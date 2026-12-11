const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Event = sequelize.define("Event", {
    organizationId: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT },
    category: { type: DataTypes.STRING, allowNull: false },

    // Dates are stored as plain text: "2027-03-15" and "09:30"
    date: { type: DataTypes.DATEONLY, allowNull: false },
    startTime: { type: DataTypes.STRING, allowNull: false },
    endTime: { type: DataTypes.STRING, allowNull: false },

    mode: { type: DataTypes.STRING, allowNull: false, defaultValue: "offline" }, // online | offline
    venue: { type: DataTypes.STRING, allowNull: false },
    organizerName: { type: DataTypes.STRING, allowNull: false },
    contactEmail: { type: DataTypes.STRING, allowNull: false },
    contactPhone: { type: DataTypes.STRING },
    bannerUrl: { type: DataTypes.STRING },
    logoUrl: { type: DataTypes.STRING },
    images: { type: DataTypes.JSON }, // extra gallery images: ["/uploads/a.jpg", ...]
    videoUrl: { type: DataTypes.STRING }, // promotional video link

    // draft | published | unpublished | cancelled
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: "draft" },
    // Set by the platform admin for reported or inappropriate events
    takenDown: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    takedownReason: { type: DataTypes.STRING },
    registrationsClosed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },

    // Registration rules (null means "no limit" / "no date")
    maxRegistrations: { type: DataTypes.INTEGER },
    registrationStart: { type: DataTypes.DATEONLY },
    registrationEnd: { type: DataTypes.DATEONLY },

    // The whole landing page (heading, theme, sections) is saved as one JSON object
    landingPage: { type: DataTypes.JSON },
});

module.exports = Event;
