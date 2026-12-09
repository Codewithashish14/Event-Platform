const app = require("./app");
const config = require("./config");
const sequelize = require("./db");
require("./models");

const startServer = async () => {
    // Creates the tables if they do not exist yet
    await sequelize.sync();

    app.listen(config.port, () => {
        console.log(`API running on http://localhost:${config.port}`);
    });
};

startServer().catch((error) => {
    console.error("Could not start the server:", error);
    process.exit(1);
});
