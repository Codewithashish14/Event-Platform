const app = require("./app");
const config = require("./config");
const sequelize = require("./db");
require("./models");
const { addMissingColumns } = require("./utils/migrate");

const startServer = async () => {
    // Creates the tables if they do not exist yet
    await sequelize.sync();
    await addMissingColumns(); // keeps older database files working

    app.listen(config.port, () => {
        console.log(`API running on http://localhost:${config.port}`);
    });
};

// A forgotten error inside a promise should be visible in the terminal
process.on("unhandledRejection", (error) => console.error("Unhandled error:", error));

startServer().catch((error) => {
    console.error("Could not start the server:", error);
    process.exit(1);
});
