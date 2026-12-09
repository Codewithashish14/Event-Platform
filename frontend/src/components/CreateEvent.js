import { useNavigate } from "react-router";
import { apiRequest } from "../utils/api";
import EventForm from "./EventForm";

const CreateEvent = () => {
    const navigate = useNavigate();

    const handleCreate = async (values) => {
        const data = await apiRequest("/api/events", { method: "POST", body: values });
        navigate(`/events/${data.event.id}`);
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-1">Create a new event</h1>
            <p className="text-gray-500 text-sm mb-4">
                Fill in the basics now. You can build the landing page, registration form and tickets next.
            </p>
            <EventForm initialValues={{}} onSubmit={handleCreate} submitLabel="Create Event" stepByStep />
        </div>
    );
};

export default CreateEvent;
