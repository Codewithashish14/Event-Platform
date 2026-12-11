// Decides if a landing page section has anything to show.
// Empty sections are hidden from the page AND from the top menu.
export const sectionHasContent = (section, event) => {
    const { type, content } = section;
    const items = content.items || [];

    if (type === "about") return Boolean(content.text) || (content.highlights || []).some(Boolean);
    if (["schedule", "speakers", "sponsors", "faqs"].includes(type)) return items.length > 0;
    if (type === "venue") return true;
    if (type === "contact") return Boolean(content.text || content.email || content.phone);
    if (type === "gallery") return (event.images || []).length > 0;
    if (type === "video") return Boolean(event.videoUrl);

    return false;
};
