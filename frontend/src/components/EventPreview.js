import { Link, useParams } from "react-router";
import useFetch from "../utils/useFetch";
import LandingPageView from "./LandingPageView";
import StatusBadge from "./StatusBadge";
import Loader from "./Loader";
import Alert from "./Alert";

// Organizer's private preview. Works even when the event is not published yet.
const EventPreview = () => {
    const { eventId } = useParams();
    const { data, loading, error } = useFetch(`/api/events/${eventId}/preview`);

    if (loading) return <Loader text="Loading preview..." />;
    if (error) return <Alert type="error">{error}</Alert>;

    return (
        <div>
            <div className="sticky top-0 z-40 bg-gray-900 text-white text-sm p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                    Preview - only you can see this <StatusBadge status={data.event.status} />
                </span>
                <Link to={`/events/${eventId}/landing-page`} className="underline">
                    Back to editor
                </Link>
            </div>
            <LandingPageView event={data.event} isPreview />
        </div>
    );
};

export default EventPreview;
