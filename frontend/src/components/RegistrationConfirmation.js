import { Link, useParams } from "react-router";
import useFetch from "../utils/useFetch";
import { formatDate, formatTime } from "../utils/formatters";
import Loader from "./Loader";
import Alert from "./Alert";

// Shown after a successful registration: /event/techfest-2027/confirmation/REG-K7P2M9XQ
const RegistrationConfirmation = () => {
    const { slug, code } = useParams();
    const { data, loading, error } = useFetch(`/api/public/registrations/${code}`);

    if (loading) return <Loader />;
    if (error) {
        return (
            <div className="max-w-md mx-auto p-6">
                <Alert type="error">{error}</Alert>
            </div>
        );
    }

    const { registration } = data;
    const { event } = registration;

    return (
        <div className="max-w-lg mx-auto bg-white border border-gray-200 rounded-lg shadow-sm p-6 mt-10">
            <div className="text-center">
                <p className="text-4xl">&#9989;</p>
                <h1 className="text-2xl font-bold mt-2">You are registered!</h1>
                <p className="text-gray-500 text-sm mt-1">A confirmation email was sent to {registration.email}.</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 my-6 text-center">
                <p className="text-sm text-gray-500">Your registration ID</p>
                <p className="text-2xl font-mono font-bold tracking-wider">{registration.registrationCode}</p>
            </div>

            <dl className="text-sm">
                <div className="flex justify-between py-2 border-b border-gray-100">
                    <dt className="text-gray-500">Name</dt>
                    <dd className="font-medium">{registration.fullName}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                    <dt className="text-gray-500">Event</dt>
                    <dd className="font-medium">{event.name}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                    <dt className="text-gray-500">Ticket</dt>
                    <dd className="font-medium">{registration.ticketName}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                    <dt className="text-gray-500">When</dt>
                    <dd className="font-medium text-right">
                        {formatDate(event.date)}, {formatTime(event.startTime)} - {formatTime(event.endTime)}
                    </dd>
                </div>
                <div className="flex justify-between py-2">
                    <dt className="text-gray-500">{event.mode === "online" ? "Online" : "Venue"}</dt>
                    <dd className="font-medium text-right">{event.venue}</dd>
                </div>
            </dl>

            <Link to={`/event/${slug}`} className="block text-center mt-6 text-indigo-600 underline">
                Back to event page
            </Link>
        </div>
    );
};

export default RegistrationConfirmation;
