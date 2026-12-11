import { useState } from "react";
import { useOutletContext } from "react-router";
import { apiDownload } from "../utils/api";
import useFetch from "../utils/useFetch";
import { formatDateTime } from "../utils/formatters";
import ParticipantDetails from "./ParticipantDetails";
import EmptyState from "./EmptyState";
import Loader from "./Loader";
import Button from "./Button";
import Alert from "./Alert";

const NO_FILTERS = { search: "", ticketCategoryId: "", from: "", to: "" };

// "Participants" tab - search, filter, view and export registrations
const Participants = () => {
    const { event } = useOutletContext();

    const [filters, setFilters] = useState(NO_FILTERS); // what the user is typing
    const [appliedFilters, setAppliedFilters] = useState(NO_FILTERS); // what was searched
    const [selected, setSelected] = useState(null);
    const [exportError, setExportError] = useState("");

    // Turns { search: "ravi", from: "" } into "search=ravi" (empty values are skipped)
    const queryString = new URLSearchParams(
        Object.entries(appliedFilters).filter(([key, value]) => value !== "")
    ).toString();

    const { data, loading, error } = useFetch(`/api/events/${event.id}/registrations?${queryString}`);

    const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

    const handleSearch = (e) => {
        e.preventDefault();
        setAppliedFilters({ ...filters, search: filters.search.trim() });
    };

    const handleClear = () => {
        setFilters(NO_FILTERS);
        setAppliedFilters(NO_FILTERS);
    };

    const handleExport = async () => {
        setExportError("");
        try {
            await apiDownload(`/api/events/${event.id}/registrations/export?${queryString}`, `${event.slug}-participants.csv`);
        } catch (err) {
            setExportError(err.message);
        }
    };

    const hasFilters = Object.values(appliedFilters).some((value) => value !== "");
    const inputClass = "h-10 rounded-lg border border-gray-300 px-3 text-sm bg-white text-gray-900";

    return (
        <div>
            <form onSubmit={handleSearch} className="bg-white border border-gray-200 rounded-lg p-4 mb-4 flex flex-wrap gap-3 items-end">
                <div>
                    <label htmlFor="search" className="block text-sm font-medium mb-1">Search</label>
                    <input id="search" name="search" value={filters.search} onChange={handleChange} placeholder="Name, email or phone" className={inputClass} />
                </div>
                <div>
                    <label htmlFor="ticketCategoryId" className="block text-sm font-medium mb-1">Ticket</label>
                    <select id="ticketCategoryId" name="ticketCategoryId" value={filters.ticketCategoryId} onChange={handleChange} className={inputClass}>
                        <option value="">All tickets</option>
                        {event.ticketCategories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="from" className="block text-sm font-medium mb-1">From</label>
                    <input id="from" name="from" type="date" value={filters.from} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                    <label htmlFor="to" className="block text-sm font-medium mb-1">To</label>
                    <input id="to" name="to" type="date" value={filters.to} onChange={handleChange} className={inputClass} />
                </div>
                <Button type="submit">Search</Button>
                <Button variant="secondary" onClick={handleClear}>Clear</Button>
                <Button variant="secondary" className="sm:ml-auto" onClick={handleExport}>Export CSV</Button>
            </form>

            <Alert type="error">{exportError || error}</Alert>

            {loading && !data ? (
                <Loader text="Loading participants..." />
            ) : (
                data && (
                    data.registrations.length === 0 ? (
                        <EmptyState
                            title={hasFilters ? "No participants match your search" : "No registrations yet"}
                            message={hasFilters ? "Try different filters." : "Publish the event and share the public link to get registrations."}
                        />
                    ) : (
                        <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Email</th>
                                        <th className="p-3">Phone</th>
                                        <th className="p-3">Ticket</th>
                                        <th className="p-3">Registered</th>
                                        <th className="p-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.registrations.map((registration) => (
                                        <tr key={registration.id} className="border-t border-gray-100">
                                            <td className="p-3">{registration.fullName}</td>
                                            <td className="p-3">{registration.email}</td>
                                            <td className="p-3">{registration.phone}</td>
                                            <td className="p-3">{registration.ticketCategory.name}</td>
                                            <td className="p-3">{formatDateTime(registration.createdAt)}</td>
                                            <td className="p-3">
                                                <button className="text-indigo-600 underline cursor-pointer" onClick={() => setSelected(registration)}>
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )
            )}

            {selected && <ParticipantDetails registration={selected} onClose={() => setSelected(null)} />}
        </div>
    );
};

export default Participants;
