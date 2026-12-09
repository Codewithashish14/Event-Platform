import { useEffect } from "react";
import { Link, useParams } from "react-router";
import useFetch from "../utils/useFetch";
import LandingPageView from "./LandingPageView";
import Loader from "./Loader";

// The public page at /event/techfest-2027 - anyone can open it, no login
const PublicEvent = () => {
    const { slug } = useParams();
    const { data, loading, error } = useFetch(`/api/public/events/${slug}`);

    useEffect(() => {
        if (data) document.title = data.event.name;
    }, [data]);

    if (loading) return <Loader text="Loading event..." />;

    if (error) {
        return (
            <div className="text-center p-10">
                <h1 className="text-2xl font-bold">Event not found</h1>
                <p className="text-gray-500 mt-2">{error}</p>
                <Link to="/" className="inline-block mt-4 text-indigo-600 underline">
                    Go to home page
                </Link>
            </div>
        );
    }

    return <LandingPageView event={data.event} />;
};

export default PublicEvent;
