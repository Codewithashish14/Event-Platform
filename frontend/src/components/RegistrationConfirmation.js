import { Link, useParams } from "react-router";
import { API_URL } from "../utils/constants";
import useFetch from "../utils/useFetch";
import { formatDate, formatTime } from "../utils/formatters";
import Icon from "./Icon";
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
        <div className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="max-w-md mx-auto">
                <div className="text-center mb-6">
                    <span className="inline-flex w-14 h-14 rounded-full items-center justify-center bg-green-100 text-green-600">
                        <Icon name="check" className="w-7 h-7" />
                    </span>
                    <h1 className="text-2xl font-bold mt-3">You are registered!</h1>
                    <p className="text-gray-500 text-sm mt-1">A confirmation email was sent to {registration.email}.</p>
                </div>

                {/* The ticket */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
                    <div className="bg-indigo-600 text-white p-5">
                        <p className="text-xs uppercase tracking-widest opacity-80">Event ticket</p>
                        <h2 className="text-xl font-bold mt-1">{event.name}</h2>
                        <p className="text-sm opacity-90 mt-1">
                            {formatDate(event.date)}, {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        </p>
                    </div>

                    <dl className="text-sm p-5 grid grid-cols-2 gap-4">
                        <div>
                            <dt className="text-gray-500">Name</dt>
                            <dd className="font-semibold">{registration.fullName}</dd>
                        </div>
                        <div>
                            <dt className="text-gray-500">Ticket</dt>
                            <dd className="font-semibold">{registration.ticketName}</dd>
                        </div>
                        <div className="col-span-2">
                            <dt className="text-gray-500">{event.mode === "online" ? "Online" : "Venue"}</dt>
                            <dd className="font-semibold">{event.venue}</dd>
                        </div>
                    </dl>

                    <div className="border-t-2 border-dashed border-gray-200 p-5 flex items-center gap-5">
                        <img src={registration.qrDataUrl} alt="Ticket QR code" className="w-28 h-28" />
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Registration ID</p>
                            <p className="text-xl font-mono font-bold tracking-wider">{registration.registrationCode}</p>
                            <p className="text-xs text-gray-500 mt-1">Show this QR code at the entrance.</p>
                        </div>
                    </div>
                </div>

                <a
                    href={`${API_URL}/api/public/registrations/${registration.registrationCode}/ticket`}
                    className="flex items-center justify-center gap-2 mt-5 px-4 py-3 rounded-xl text-white font-semibold bg-indigo-600 hover:bg-indigo-700"
                >
                    <Icon name="download" className="w-5 h-5" /> Download ticket (PDF)
                </a>

                <Link to={`/event/${slug}`} className="block text-center mt-4 text-indigo-600 underline text-sm">
                    Back to event page
                </Link>
            </div>
        </div>
    );
};

export default RegistrationConfirmation;
