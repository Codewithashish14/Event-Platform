import { Link } from "react-router";
import useFetch from "../utils/useFetch";
import { formatDateTime } from "../utils/formatters";
import StatCard from "./StatCard";
import EventCard from "./EventCard";
import EmptyState from "./EmptyState";
import Loader from "./Loader";
import Alert from "./Alert";

const Dashboard = () => {
    const { data, loading, error } = useFetch("/api/dashboard");

    if (loading) return <Loader text="Loading your dashboard..." />;
    if (error) return <Alert type="error">{error}</Alert>;

    const { stats, upcomingEvents, pastEvents, recentRegistrations } = data;

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <h1 className="text-2xl font-bold">Dashboard</h1>
                {/* Quick action */}
                <Link to="/events/new" className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white">
                    + Create Event
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <StatCard label="Total events" value={stats.totalEvents} />
                <StatCard label="Active events" value={stats.activeEvents} />
                <StatCard label="Total registrations" value={stats.totalRegistrations} />
            </div>

            <h2 className="text-xl font-bold mb-3">Upcoming events</h2>
            {upcomingEvents.length === 0 ? (
                <EmptyState title="No upcoming events" message="Create your first event and share its page with the world.">
                    <Link to="/events/new" className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white">
                        Create Event
                    </Link>
                </EmptyState>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {upcomingEvents.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            )}

            <h2 className="text-xl font-bold mt-8 mb-3">Past events</h2>
            {pastEvents.length === 0 ? (
                <p className="text-gray-500 text-sm">No past events yet.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pastEvents.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            )}

            <h2 className="text-xl font-bold mt-8 mb-3">Recent registrations</h2>
            {recentRegistrations.length === 0 ? (
                <p className="text-gray-500 text-sm">No registrations yet.</p>
            ) : (
                <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Event</th>
                                <th className="p-3">Registered</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentRegistrations.map((registration) => (
                                <tr key={registration.id} className="border-t border-gray-100">
                                    <td className="p-3">{registration.fullName}</td>
                                    <td className="p-3">{registration.event.name}</td>
                                    <td className="p-3">{formatDateTime(registration.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
