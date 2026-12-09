const sequelize = require("../db");
const { FormField } = require("../models");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { validateFormFields } = require("../utils/formFieldRules");

// PUT /api/events/:eventId/form-fields   body: { fields: [...] }
// The builder sends the full list every time, so we replace the old list with the new one.
// Old registrations keep the labels they were saved with, so nothing is lost.
const saveFormFields = asyncHandler(async (req, res) => {
    const { fields, errors } = validateFormFields(req.body.fields);
    if (Object.keys(errors).length > 0) throw new AppError(400, "Please fix the form fields.", errors);

    await sequelize.transaction(async (transaction) => {
        await FormField.destroy({ where: { eventId: req.event.id }, transaction });
        await FormField.bulkCreate(
            fields.map((field) => ({ ...field, eventId: req.event.id })),
            { transaction }
        );
    });

    const savedFields = await FormField.findAll({ where: { eventId: req.event.id }, order: [["position", "ASC"]] });
    res.json({ formFields: savedFields });
});

module.exports = { saveFormFields };
