import { useState } from "react";
import { useOutletContext } from "react-router";
import { apiRequest } from "../utils/api";
import EventForm from "./EventForm";
import Alert from "./Alert";

// "Details" tab - edit the basic event information
const EventDetails = () => {
    const { event, reloadEvent } = useOutletContext();
    const [saved, setSaved] = useState(false);

    const handleSave = async (values) => {
        setSaved(false);
        await apiRequest(`/api/events/${event.id}`, { method: "PUT", body: values });
        setSaved(true);
        reloadEvent();
    };

    return (
        <div className="max-w-2xl">
            {saved && <Alert type="success">Event details saved.</Alert>}
            <EventForm initialValues={event} onSubmit={handleSave} submitLabel="Save Changes" />
        </div>
    );
};

export default EventDetails;
