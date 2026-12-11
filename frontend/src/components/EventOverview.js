import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import { apiRequest } from "../utils/api";
import useFetch from "../utils/useFetch";
import { formatDate, formatTime } from "../utils/formatters";
import StatCard from "./StatCard";
import RegistrationsChart from "./RegistrationsChart";
import Button from "./Button";
import Alert from "./Alert";
import Loader from "./Loader";
import Icon from "./Icon";

const EventOverview = () => {
    const { event, reloadEvent } = useOutletContext();
    const { data: stats, loading, reload: reloadStats } = useFetch(`/api/events/${event.id}/stats`);
    const [message, setMessage] = useState({ type: "", text: "" });
    const navigate = useNavigate();

    const publicUrl = `${window.location.origin}/event/${event.slug}`;
    const isPublished = event.status === "published";

    const runAction = async (action, confirmText) => {
        if (confirmText && !window.confirm(confirmText)) return;

        try {
            await apiRequest(`/api/events/${event.id}/status`, { method: "PATCH", body: { action } });
            setMessage({ type: "success", text: "Event updated." });
            reloadEvent();
            reloadStats();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this event and all its registrations? This cannot be undone.")) return;

        try {
            await apiRequest(`/api/events/${event.id}`, { method: "DELETE" });
            navigate("/dashboard");
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    };

    // The clipboard can be blocked by the browser (for example on a non-secure address),
    // so we catch the error and use an older method as a backup.
    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(publicUrl);
        } catch (error) {
            const textBox = document.createElement("textarea");
            textBox.value = publicUrl;
            document.body.appendChild(textBox);
            textBox.select();
            const copied = document.execCommand("copy");
            document.body.removeChild(textBox);

            if (!copied) return setMessage({ type: "error", text: `Could not copy. Copy it manually: ${publicUrl}` });
        }
        setMessage({ type: "success", text: "Public link copied." });
    };

    return (
        <div>
            <Alert type={message.type || "info"}>{message.text}</Alert>

            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600">
                    {formatDate(event.date)}, {formatTime(event.startTime)} - {formatTime(event.endTime)} &middot;{" "}
                    {event.mode === "online" ? "Online" : "Offline"} &middot; {event.venue}
                </p>

                {isPublished ? (
                    <p className="text-sm mt-2">
                        Public link:{" "}
                        <a href={publicUrl} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
                            {publicUrl}
                        </a>
                    </p>
                ) : (
                    <p className="text-sm mt-2 text-gray-500">The public link works only when the event is published. Use "Publish event" below.</p>
                )}
            </div>

            <h2 className="text-xl font-bold mb-3">Actions</h2>
            <div className="flex flex-wrap gap-2 mb-6">
                <Link to={`/events/${event.id}/preview`} target="_blank" className="px-4 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300">
                    Preview page
                </Link>

                {isPublished ? (
                    <>
                        <a
                            href={publicUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            <Icon name="external" className="w-4 h-4" /> View public page
                        </a>
                        <Button variant="secondary" onClick={handleCopyLink}>
                            Copy public link
                        </Button>
                        <Button variant="secondary" onClick={() => runAction("unpublish")}>
                            Unpublish
                        </Button>
                    </>
                ) : (
                    event.status !== "cancelled" && <Button onClick={() => runAction("publish")}>Publish event</Button>
                )}

                {event.registrationsClosed ? (
                    <Button variant="secondary" onClick={() => runAction("open-registrations")}>
                        Re-open registrations
                    </Button>
                ) : (
                    <Button variant="secondary" onClick={() => runAction("close-registrations", "Stop accepting new registrations?")}>
                        Close registrations
                    </Button>
                )}

                {event.status !== "cancelled" && (
                    <Button variant="danger" onClick={() => runAction("cancel", "Cancel this event? Its public page will be hidden.")}>
                        Cancel event
                    </Button>
                )}
                <Button variant="danger" onClick={handleDelete}>
                    Delete event
                </Button>
            </div>

            {event.registrationsClosed && <Alert type="info">Registrations are closed. Nobody can register right now.</Alert>}

            <h2 className="text-xl font-bold mb-3">Registrations</h2>
            {loading && !stats ? (
                <Loader />
            ) : (
                stats && (
                    <div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                            <StatCard label="Total registrations" value={stats.totalRegistrations} />
                            <StatCard label="Seats remaining" value={stats.seatsRemaining} />
                            <StatCard label="Event limit" value={stats.maxRegistrations || "No limit"} />
                        </div>

                        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
                            <h3 className="font-bold mb-3">Registrations over time</h3>
                            <RegistrationsChart data={stats.registrationsOverTime} />
                        </div>

                        <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-3">Ticket category</th>
                                        <th className="p-3">Registered</th>
                                        <th className="p-3">Quantity</th>
                                        <th className="p-3">Seats left</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.perCategory.map((category) => (
                                        <tr key={category.id} className="border-t border-gray-100">
                                            <td className="p-3">{category.name}</td>
                                            <td className="p-3">{category.registered}</td>
                                            <td className="p-3">{category.quantity}</td>
                                            <td className="p-3">{category.remaining}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            )}
        </div>
    );
};

export default EventOverview;
