import { useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { apiRequest } from "../utils/api";
import { logoutAdmin } from "../utils/adminSlice";
import { formatDate } from "../utils/formatters";
import useFetch from "../utils/useFetch";
import StatCard from "./StatCard";
import StatusBadge from "./StatusBadge";
import EmptyState from "./EmptyState";
import Loader from "./Loader";
import Button from "./Button";
import Alert from "./Alert";

// The platform owner's page: platform totals, all organizations, all events
const AdminDashboard = () => {
    const admin = useSelector((store) => store.admin.admin);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const overview = useFetch("/api/admin/overview");
    const organizations = useFetch("/api/admin/organizations");
    const events = useFetch("/api/admin/events");

    const [tab, setTab] = useState("organizations");
    const [message, setMessage] = useState({ type: "", text: "" });

    const handleLogout = () => {
        dispatch(logoutAdmin());
        navigate("/admin/login");
    };

    const runUpdate = async (path, body, successText) => {
        try {
            await apiRequest(path, { method: "PATCH", body });
            setMessage({ type: "success", text: successText });
            overview.reload();
            organizations.reload();
            events.reload();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    };

    const toggleOrganization = (organization) => {
        const action = organization.isActive ? "deactivate" : "activate";
        if (!window.confirm(`Do you want to ${action} ${organization.name}?`)) return;
        runUpdate(`/api/admin/organizations/${organization.id}/status`, { isActive: !organization.isActive }, `${organization.name} is now ${organization.isActive ? "deactivated" : "active"}.`);
    };

    const toggleTakedown = (event) => {
        if (event.takenDown) {
            return runUpdate(`/api/admin/events/${event.id}/takedown`, { takenDown: false }, `"${event.name}" is visible again.`);
        }

        const reason = window.prompt(`Why do you want to take down "${event.name}"?`, "Reported as inappropriate.");
        if (reason === null) return; // admin pressed Cancel
        runUpdate(`/api/admin/events/${event.id}/takedown`, { takenDown: true, reason }, `"${event.name}" was taken down.`);
    };

    const tabClass = (name) =>
        `px-4 py-2 text-sm font-medium border-b-2 cursor-pointer ${tab === name ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-600"}`;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-gray-900 text-white">
                <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 p-4">
                    <h1 className="font-bold text-lg">EventPlatform Admin</h1>
                    <div className="flex items-center gap-4 text-sm">
                        <span>{admin?.email}</span>
                        <button className="px-3 py-1 border border-gray-500 rounded-lg cursor-pointer" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto p-4">
                <Alert type={message.type || "info"}>{message.text}</Alert>

                {overview.data && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <StatCard label="Organizations" value={overview.data.totalOrganizations} />
                        <StatCard label="Active organizations" value={overview.data.activeOrganizations} />
                        <StatCard label="Total events" value={overview.data.totalEvents} />
                        <StatCard label="Registrations on platform" value={overview.data.totalRegistrations} />
                    </div>
                )}

                <div className="flex border-b border-gray-200 mb-4">
                    <button className={tabClass("organizations")} onClick={() => setTab("organizations")}>
                        Organizations
                    </button>
                    <button className={tabClass("events")} onClick={() => setTab("events")}>
                        All events
                    </button>
                </div>

                {tab === "organizations" &&
                    (organizations.loading && !organizations.data ? (
                        <Loader />
                    ) : organizations.error ? (
                        <Alert type="error">{organizations.error}</Alert>
                    ) : organizations.data.organizations.length === 0 ? (
                        <EmptyState title="No organizations yet" message="Organizations appear here after they sign up." />
                    ) : (
                        <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Email</th>
                                        <th className="p-3">Events</th>
                                        <th className="p-3">Registrations</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {organizations.data.organizations.map((organization) => (
                                        <tr key={organization.id} className="border-t border-gray-100">
                                            <td className="p-3 font-medium">{organization.name}</td>
                                            <td className="p-3">{organization.email}</td>
                                            <td className="p-3">{organization.eventCount}</td>
                                            <td className="p-3">{organization.registrationCount}</td>
                                            <td className="p-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${organization.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                                    {organization.isActive ? "Active" : "Deactivated"}
                                                </span>
                                            </td>
                                            <td className="p-3">
                                                <Button variant={organization.isActive ? "danger" : "secondary"} onClick={() => toggleOrganization(organization)}>
                                                    {organization.isActive ? "Deactivate" : "Activate"}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}

                {tab === "events" &&
                    (events.loading && !events.data ? (
                        <Loader />
                    ) : events.error ? (
                        <Alert type="error">{events.error}</Alert>
                    ) : events.data.events.length === 0 ? (
                        <EmptyState title="No events yet" message="Events created by organizations appear here." />
                    ) : (
                        <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-3">Event</th>
                                        <th className="p-3">Organization</th>
                                        <th className="p-3">Date</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Registrations</th>
                                        <th className="p-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.data.events.map((event) => (
                                        <tr key={event.id} className="border-t border-gray-100">
                                            <td className="p-3 font-medium">
                                                {event.status === "published" && !event.takenDown ? (
                                                    <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
                                                        {event.name}
                                                    </a>
                                                ) : (
                                                    event.name
                                                )}
                                            </td>
                                            <td className="p-3">{event.organization.name}</td>
                                            <td className="p-3">{formatDate(event.date)}</td>
                                            <td className="p-3">
                                                {event.takenDown ? (
                                                    <span title={event.takedownReason} className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                                        Taken down
                                                    </span>
                                                ) : (
                                                    <StatusBadge status={event.status} />
                                                )}
                                            </td>
                                            <td className="p-3">{event.registrationCount}</td>
                                            <td className="p-3">
                                                <Button variant={event.takenDown ? "secondary" : "danger"} onClick={() => toggleTakedown(event)}>
                                                    {event.takenDown ? "Restore" : "Take down"}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
            </main>
        </div>
    );
};

export default AdminDashboard;
