import { Link, NavLink, Outlet, useParams } from "react-router";
import useFetch from "../utils/useFetch";
import StatusBadge from "./StatusBadge";
import Loader from "./Loader";
import Alert from "./Alert";

const TABS = [
    { to: "", label: "Overview", end: true },
    { to: "details", label: "Details" },
    { to: "landing-page", label: "Landing Page" },
    { to: "form", label: "Registration Form" },
    { to: "tickets", label: "Tickets" },
    { to: "participants", label: "Participants" },
];

// The page around one event: title, tabs, and the selected tab below (<Outlet />)
const EventManage = () => {
    const { eventId } = useParams();
    const { data, loading, error, reload } = useFetch(`/api/events/${eventId}`);

    if (loading && !data) return <Loader text="Loading event..." />;
    if (error && !data) {
        return (
            <div>
                <Alert type="error">{error}</Alert>
                <Link to="/dashboard" className="text-indigo-600 underline">
                    Back to dashboard
                </Link>
            </div>
        );
    }

    const event = data.event;

    return (
        <div>
            <Link to="/dashboard" className="text-sm text-indigo-600">
                &larr; All events
            </Link>

            <div className="flex flex-wrap items-center gap-3 mt-2 mb-4">
                <h1 className="text-2xl font-bold">{event.name}</h1>
                <StatusBadge status={event.status} />
            </div>

            {event.takenDown && (
                <Alert type="error">
                    This event was taken down by the platform admin and is hidden from the public. Reason: {event.takedownReason}
                </Alert>
            )}

            <nav className="flex flex-wrap gap-2 border-b border-gray-200 mb-6">
                {TABS.map((tab) => (
                    <NavLink
                        key={tab.label}
                        to={tab.to}
                        end={tab.end}
                        className={({ isActive }) =>
                            `px-3 py-2 text-sm font-medium border-b-2 ${
                                isActive ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-600"
                            }`
                        }
                    >
                        {tab.label}
                    </NavLink>
                ))}
            </nav>

            {/* The selected tab gets the event through useOutletContext() */}
            <Outlet context={{ event, reloadEvent: reload }} />
        </div>
    );
};

export default EventManage;
