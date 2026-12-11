import InputField from "./InputField";
import ListEditor from "./ListEditor";

// The input boxes for each type of section
const LIST_SECTIONS = {
    schedule: {
        addLabel: "Add schedule item",
        fields: [
            { name: "time", label: "Time (e.g. 10:30 AM)" },
            { name: "title", label: "Title" },
            { name: "description", label: "Description", type: "textarea" },
        ],
    },
    speakers: {
        addLabel: "Add speaker",
        fields: [
            { name: "name", label: "Name" },
            { name: "role", label: "Role / Company" },
            { name: "bio", label: "Short bio", type: "textarea" },
            { name: "imageUrl", label: "Photo", type: "image" },
        ],
    },
    sponsors: {
        addLabel: "Add sponsor",
        fields: [
            { name: "name", label: "Sponsor name" },
            { name: "link", label: "Website link (https://...)" },
            { name: "imageUrl", label: "Logo", type: "image" },
        ],
    },
    faqs: {
        addLabel: "Add question",
        fields: [
            { name: "question", label: "Question" },
            { name: "answer", label: "Answer", type: "textarea" },
        ],
    },
};

// section = { type, title, content }. onChange gets the new content object.
const SectionEditor = ({ section, onChange }) => {
    const { type, content } = section;

    if (LIST_SECTIONS[type]) {
        return (
            <ListEditor
                items={content.items || []}
                fields={LIST_SECTIONS[type].fields}
                addLabel={LIST_SECTIONS[type].addLabel}
                onChange={(items) => onChange({ ...content, items })}
            />
        );
    }

    if (type === "about") {
        return (
            <div>
                <InputField
                    label="Description"
                    name="about-text"
                    as="textarea"
                    rows={6}
                    value={content.text || ""}
                    onChange={(e) => onChange({ ...content, text: e.target.value })}
                />
                <InputField
                    label="Highlights (one per line)"
                    name="about-highlights"
                    as="textarea"
                    rows={4}
                    value={(content.highlights || []).join("\n")}
                    onChange={(e) => onChange({ ...content, highlights: e.target.value.split("\n") })}
                />
            </div>
        );
    }

    if (type === "gallery" || type === "video") {
        return (
            <p className="text-sm text-gray-500">
                This section shows the {type === "gallery" ? "images" : "video link"} from the <strong>Details</strong> tab. Edit them
                there. Use the heading above and the arrows or drag handle to place it on the page.
            </p>
        );
    }

    if (type === "venue") {
        return (
            <InputField
                label="Extra venue details (directions, parking, how to join...)"
                name="venue-text"
                as="textarea"
                value={content.text || ""}
                onChange={(e) => onChange({ ...content, text: e.target.value })}
            />
        );
    }

    if (type === "contact") {
        return (
            <div>
                <InputField label="Message" name="contact-text" as="textarea" rows={2} value={content.text || ""} onChange={(e) => onChange({ ...content, text: e.target.value })} />
                <InputField label="Email" name="contact-email" value={content.email || ""} onChange={(e) => onChange({ ...content, email: e.target.value })} />
                <InputField label="Phone" name="contact-phone" value={content.phone || ""} onChange={(e) => onChange({ ...content, phone: e.target.value })} />
            </div>
        );
    }

    return null;
};

export default SectionEditor;
