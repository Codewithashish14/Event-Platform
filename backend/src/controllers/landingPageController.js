const asyncHandler = require("../utils/asyncHandler");
const { sanitizeLandingPage } = require("../utils/landingPage");

// PUT /api/events/:eventId/landing-page
const saveLandingPage = asyncHandler(async (req, res) => {
    const landingPage = sanitizeLandingPage(req.body);
    await req.event.update({ landingPage });
    res.json({ landingPage });
});

module.exports = { saveLandingPage };
