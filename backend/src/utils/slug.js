const { Event } = require("../models");

// "TechFest 2027!" -> "techfest-2027"
const slugify = (text) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "event";

// If "techfest-2027" is already used, try "techfest-2027-2", "techfest-2027-3" ...
const createUniqueSlug = async (name) => {
    const baseSlug = slugify(name);
    let slug = baseSlug;
    let count = 1;

    while (await Event.findOne({ where: { slug } })) {
        count++;
        slug = `${baseSlug}-${count}`;
    }

    return slug;
};

module.exports = { slugify, createUniqueSlug };
