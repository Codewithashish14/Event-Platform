import InputField from "./InputField";
import ImageUpload from "./ImageUpload";
import Button from "./Button";

// Edits a list of items (schedule rows, speakers, sponsors, FAQs).
// fields = [{ name: "title", label: "Title", type: "text" | "textarea" | "image" }]
const ListEditor = ({ items, fields, onChange, addLabel }) => {
    const handleFieldChange = (index, name, value) => {
        onChange(items.map((item, itemIndex) => (itemIndex === index ? { ...item, [name]: value } : item)));
    };

    const handleAdd = () => {
        const emptyItem = {};
        fields.forEach((field) => {
            emptyItem[field.name] = "";
        });
        onChange([...items, emptyItem]);
    };

    const handleRemove = (index) => {
        onChange(items.filter((item, itemIndex) => itemIndex !== index));
    };

    return (
        <div>
            {items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3 mb-3 bg-gray-50">
                    {fields.map((field) => {
                        if (field.type === "image") {
                            return (
                                <ImageUpload
                                    key={field.name}
                                    label={field.label}
                                    value={item[field.name]}
                                    onChange={(url) => handleFieldChange(index, field.name, url)}
                                />
                            );
                        }

                        return (
                            <InputField
                                key={field.name}
                                label={field.label}
                                name={`${field.name}-${index}`}
                                as={field.type === "textarea" ? "textarea" : "input"}
                                rows={field.type === "textarea" ? 2 : undefined}
                                value={item[field.name] || ""}
                                onChange={(e) => handleFieldChange(index, field.name, e.target.value)}
                            />
                        );
                    })}
                    <Button variant="danger" onClick={() => handleRemove(index)}>
                        Remove
                    </Button>
                </div>
            ))}

            <Button variant="secondary" onClick={handleAdd}>
                + {addLabel}
            </Button>
        </div>
    );
};

export default ListEditor;
