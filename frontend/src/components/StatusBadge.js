import { STATUS_LABELS } from "../utils/constants";

const STYLES = {
    draft: "bg-gray-200 text-gray-700",
    published: "bg-green-100 text-green-700",
    unpublished: "bg-yellow-100 text-yellow-700",
    cancelled: "bg-red-100 text-red-700",
};

const StatusBadge = ({ status }) => {
    return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${STYLES[status]}`}>
            {STATUS_LABELS[status] || status}
        </span>
    );
};

export default StatusBadge;
