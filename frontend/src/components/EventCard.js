import { Link } from "react-router";
import { formatDate, formatTime } from "../utils/formatters";
import StatusBadge from "./StatusBadge";

// One event in a list on the dashboard
const EventCard = ({ event }) => {
    return (
        <Link
            to={`/events/${event.id}`}
            className="block bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md"
        >
            <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-lg">{event.name}</h3>
                <StatusBadge status={event.status} />
            </div>
            <p className="text-sm text-gray-600 mt-1">
                {formatDate(event.date)} &middot; {formatTime(event.startTime)}
            </p>
            <p className="text-sm text-gray-600">{event.venue}</p>
            <p className="text-sm font-medium mt-2">{event.registrationCount} registrations</p>
        </Link>
    );
};

export default EventCard;
