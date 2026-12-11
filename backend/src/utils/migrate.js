const sequelize = require("../db");

// sequelize.sync() creates missing TABLES but never adds new COLUMNS to an existing table.
// This function adds any new columns, so an older database.sqlite keeps working after an update.
const addMissingColumns = async () => {
    const queryInterface = sequelize.getQueryInterface();

    for (const model of Object.values(sequelize.models)) {
        const tableName = model.getTableName();
        const existingColumns = await queryInterface.describeTable(tableName);

        for (const [name, attribute] of Object.entries(model.getAttributes())) {
            const columnName = attribute.field || name;
            if (!existingColumns[columnName]) {
                await queryInterface.addColumn(tableName, columnName, attribute);
            }
        }
    }
};

module.exports = { addMissingColumns };
