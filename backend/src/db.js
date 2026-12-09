const { Sequelize } = require("sequelize");
const config = require("./config");

// SQLite keeps the whole database in one file - no database server to install.
const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: config.databaseFile,
    logging: false,
});

module.exports = sequelize;
