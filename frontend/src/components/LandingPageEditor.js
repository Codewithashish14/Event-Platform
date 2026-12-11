import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import { apiRequest } from "../utils/api";
import { FONT_OPTIONS, SECTION_TITLES, TEMPLATES } from "../utils/constants";
import useDragReorder from "../utils/useDragReorder";
import InputField from "./InputField";
import ImageUpload from "./ImageUpload";
import SectionEditor from "./SectionEditor";
import Icon from "./Icon";
import Button from "./Button";
import Alert from "./Alert";

// What a new section looks like when it is added
const createEmptySection = (type) => ({
    type,
    title: SECTION_TITLES[type],
    content: type === "about" ? { text: "", highlights: [] } : ["venue", "contact", "gallery", "video"].includes(type) ? {} : { items: [] },
});

// "Landing Page" tab - the no-code page builder
const LandingPageEditor = () => {
    const { event, reloadEvent } = useOutletContext();
    const [page, setPage] = useState(event.landingPage);
    const [typeToAdd, setTypeToAdd] = useState("");
    const [openTypes, setOpenTypes] = useState([]); // sections that are expanded for editing
    const toggleOpen = (type) => setOpenTypes(openTypes.includes(type) ? openTypes.filter((item) => item !== type) : [...openTypes, type]);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [saving, setSaving] = useState(false);

    const setSections = (sections) => setPage({ ...page, sections });
    const { getHandleProps, getDropProps, draggingIndex } = useDragReorder(page.sections, setSections);

    const usedTypes = page.sections.map((section) => section.type);
    const availableTypes = Object.keys(SECTION_TITLES).filter((type) => !usedTypes.includes(type));

    const handleTextChange = (e) => setPage({ ...page, [e.target.name]: e.target.value });
    const handleThemeChange = (e) => setPage({ ...page, theme: { ...page.theme, [e.target.name]: e.target.value } });

    // ---- Sections: update, move up/down, remove, add ----
    const updateSection = (index, changes) => {
        setPage({
            ...page,
            sections: page.sections.map((section, i) => (i === index ? { ...section, ...changes } : section)),
        });
    };

    const moveSection = (index, direction) => {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= page.sections.length) return;

        const sections = [...page.sections];
        [sections[index], sections[newIndex]] = [sections[newIndex], sections[index]]; // swap
        setPage({ ...page, sections });
    };

    const removeSection = (index) => {
        setPage({ ...page, sections: page.sections.filter((section, i) => i !== index) });
    };

    const addSection = () => {
        if (!typeToAdd) return;
        setPage({ ...page, sections: [...page.sections, createEmptySection(typeToAdd)] });
        setOpenTypes([...openTypes, typeToAdd]); // open it, so the organizer can fill it
        setTypeToAdd("");
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage({ type: "", text: "" });

        try {
            const data = await apiRequest(`/api/events/${event.id}/landing-page`, { method: "PUT", body: page });
            setPage(data.landingPage);
            setMessage({ type: "success", text: "Landing page saved." });
            reloadEvent();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl">
            {/* Stays visible while scrolling, so Save is always close */}
            <div className="sticky top-0 z-20 py-3 mb-4 flex flex-wrap items-center justify-between gap-2 bg-gray-50/95 backdrop-blur border-b border-gray-200">
                <p className="text-sm text-gray-500">Save your changes, then open the preview to see the page.</p>
                <div className="flex gap-2">
                    <Link to={`/events/${event.id}/preview`} target="_blank" className="inline-flex items-center min-h-10 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300 hover:bg-gray-100">
                        Preview
                    </Link>
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? "Saving..." : "Save page"}
                    </Button>
                </div>
            </div>

            <Alert type={message.type || "info"}>{message.text}</Alert>

            <section className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                <h2 className="font-bold text-lg mb-3">Page header</h2>
                <InputField label="Main heading" name="heading" value={page.heading} onChange={handleTextChange} />
                <InputField label="Tagline" name="tagline" value={page.tagline} onChange={handleTextChange} />
                <ImageUpload label="Banner image" value={page.bannerUrl} onChange={(url) => setPage({ ...page, bannerUrl: url })} />
                <p className="text-xs text-gray-500 -mt-2">If empty, the event banner from the Details tab is used.</p>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                <h2 className="font-bold text-lg mb-3">Template</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {TEMPLATES.map((template) => (
                        <label
                            key={template.value}
                            className={`border-2 rounded-lg p-3 cursor-pointer text-sm ${
                                page.template === template.value ? "border-indigo-600 bg-indigo-50" : "border-gray-200"
                            }`}
                        >
                            <input
                                type="radio"
                                name="template"
                                value={template.value}
                                checked={page.template === template.value}
                                onChange={handleTextChange}
                                className="mr-2"
                            />
                            <span className="font-semibold">{template.label}</span>
                            <span className="block text-gray-500 mt-1">{template.description}</span>
                        </label>
                    ))}
                </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                <h2 className="font-bold text-lg mb-3">Colors & font</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <InputField label="Main color" name="primaryColor" type="color" value={page.theme.primaryColor} onChange={handleThemeChange} />
                    <InputField label="Background" name="backgroundColor" type="color" value={page.theme.backgroundColor} onChange={handleThemeChange} />
                    <InputField label="Text color" name="textColor" type="color" value={page.theme.textColor} onChange={handleThemeChange} />
                </div>
                <InputField label="Font" name="fontFamily" as="select" value={page.theme.fontFamily} onChange={handleThemeChange}>
                    {FONT_OPTIONS.map((font) => (
                        <option key={font.value} value={font.value}>
                            {font.label}
                        </option>
                    ))}
                </InputField>
            </section>

            <h2 className="font-bold text-lg">Sections</h2>
            <p className="text-sm text-gray-500 mb-3">Drag a section by its handle, or use the arrow buttons, to change the order. Click a section name to edit it.</p>
            {page.sections.length === 0 && <Alert type="info">No sections yet. Add one below.</Alert>}

            {page.sections.map((section, index) => (
                <section
                    key={section.type}
                    {...getDropProps(index)}
                    className={`bg-white border rounded-lg p-4 mb-4 ${draggingIndex === index ? "opacity-50 border-indigo-400" : "border-gray-200"}`}
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-3">
                            <span
                                {...getHandleProps(index)}
                                role="button"
                                aria-label={`Drag ${section.title}`}
                                title="Drag to reorder"
                                className="cursor-grab px-2 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                            >
                                <Icon name="drag" className="w-4 h-4" />
                            </span>
                            <button
                                type="button"
                                aria-expanded={openTypes.includes(section.type)}
                                onClick={() => toggleOpen(section.type)}
                                className="flex items-center gap-2 font-semibold text-left"
                            >
                                {section.title || SECTION_TITLES[section.type]}
                                <span className={`text-gray-500 transition-transform ${openTypes.includes(section.type) ? "rotate-180" : ""}`}>
                                    <Icon name="chevron" className="w-4 h-4" />
                                </span>
                            </button>
                        </span>
                        <div className="flex gap-1">
                            <Button variant="secondary" aria-label={`Move ${section.title} up`} disabled={index === 0} onClick={() => moveSection(index, -1)}>
                                &uarr;
                            </Button>
                            <Button variant="secondary" aria-label={`Move ${section.title} down`} disabled={index === page.sections.length - 1} onClick={() => moveSection(index, 1)}>
                                &darr;
                            </Button>
                            <Button variant="danger" onClick={() => removeSection(index)}>
                                Remove
                            </Button>
                        </div>
                    </div>

                    {openTypes.includes(section.type) && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <InputField
                                label="Section heading"
                                name={`title-${section.type}`}
                                value={section.title}
                                onChange={(e) => updateSection(index, { title: e.target.value })}
                            />
                            <SectionEditor section={section} onChange={(content) => updateSection(index, { content })} />
                        </div>
                    )}
                </section>
            ))}

            {availableTypes.length > 0 && (
                <div className="flex flex-wrap gap-2 items-center mb-8">
                    <select
                        aria-label="Section to add"
                        value={typeToAdd}
                        onChange={(e) => setTypeToAdd(e.target.value)}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white"
                    >
                        <option value="">Choose a section to add</option>
                        {availableTypes.map((type) => (
                            <option key={type} value={type}>
                                {SECTION_TITLES[type]}
                            </option>
                        ))}
                    </select>
                    <Button variant="secondary" onClick={addSection} disabled={!typeToAdd}>
                        + Add section
                    </Button>
                </div>
            )}
        </div>
    );
};

export default LandingPageEditor;
