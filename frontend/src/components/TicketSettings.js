import { useState } from "react";
import { useOutletContext } from "react-router";
import { apiRequest } from "../utils/api";
import InputField from "./InputField";
import Button from "./Button";
import Alert from "./Alert";

// "Tickets" tab - ticket categories, seat limits and registration dates
const TicketSettings = () => {
    const { event, reloadEvent } = useOutletContext();

    const [categories, setCategories] = useState(
        event.ticketCategories.map((category) => ({ id: category.id, name: category.name, quantity: category.quantity }))
    );
    const [settings, setSettings] = useState({
        maxRegistrations: event.maxRegistrations || "",
        registrationStart: event.registrationStart || "",
        registrationEnd: event.registrationEnd || "",
    });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ type: "", text: "" });
    const [saving, setSaving] = useState(false);

    const handleSettingChange = (e) => setSettings({ ...settings, [e.target.name]: e.target.value });

    const updateCategory = (index, changes) => {
        setCategories(categories.map((category, i) => (i === index ? { ...category, ...changes } : category)));
    };

    const addCategory = () => setCategories([...categories, { name: "", quantity: 10 }]);
    const removeCategory = (index) => setCategories(categories.filter((category, i) => i !== index));

    const handleSave = async () => {
        setErrors({});
        setMessage({ type: "", text: "" });
        setSaving(true);

        try {
            await apiRequest(`/api/events/${event.id}/tickets`, { method: "PUT", body: { ...settings, categories } });
            setMessage({ type: "success", text: "Ticket settings saved." });
            reloadEvent();
        } catch (err) {
            setErrors(err.errors);
            setMessage({ type: "error", text: err.errors?.categories || err.message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-3xl">
            <Alert type={message.type || "info"}>{message.text}</Alert>

            <section className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                <h2 className="font-bold text-lg mb-3">Ticket categories</h2>
                <p className="text-sm text-gray-500 mb-3">All tickets are free. Categories decide who can register and how many.</p>

                {categories.map((category, index) => (
                    <div key={index} className="mb-3">
                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-3 items-end">
                            <InputField label="Name" name={`ticket-name-${index}`} value={category.name} onChange={(e) => updateCategory(index, { name: e.target.value })} placeholder="e.g. Student Pass" />
                            <InputField label="Seats" name={`ticket-quantity-${index}`} type="number" min="1" value={category.quantity} onChange={(e) => updateCategory(index, { quantity: e.target.value })} />
                            <div className="mb-4">
                                <Button variant="danger" onClick={() => removeCategory(index)} disabled={categories.length === 1}>
                                    Remove
                                </Button>
                            </div>
                        </div>
                        {errors[`category-${index}`] && <p className="text-red-600 text-sm -mt-2">{errors[`category-${index}`]}</p>}
                    </div>
                ))}

                <Button variant="secondary" onClick={addCategory}>
                    + Add category
                </Button>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                <h2 className="font-bold text-lg mb-3">Limits & dates</h2>
                <InputField label="Maximum registrations for the whole event (leave empty for no limit)" name="maxRegistrations" type="number" min="1" value={settings.maxRegistrations} onChange={handleSettingChange} error={errors.maxRegistrations} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Registration opens (optional)" name="registrationStart" type="date" value={settings.registrationStart} onChange={handleSettingChange} error={errors.registrationStart} />
                    <InputField label="Registration closes (optional)" name="registrationEnd" type="date" value={settings.registrationEnd} onChange={handleSettingChange} error={errors.registrationEnd} />
                </div>
            </section>

            <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save tickets"}
            </Button>
        </div>
    );
};

export default TicketSettings;
