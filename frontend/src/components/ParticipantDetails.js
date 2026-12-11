import { formatDateTime, imageUrl } from "../utils/formatters";
import Button from "./Button";

// A pop-up with everything one participant submitted
const ParticipantDetails = ({ registration, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div
                role="dialog"
                aria-label="Participant details"
                className="bg-white rounded-lg shadow-lg max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold mb-1">{registration.fullName}</h2>
                <p className="text-sm text-gray-500 mb-4">
                    {registration.registrationCode} &middot; {registration.ticketCategory.name} &middot;{" "}
                    {formatDateTime(registration.createdAt)}
                </p>

                <dl className="text-sm">
                    {registration.answers.map((answer, index) => (
                        <div key={index} className="py-2 border-b border-gray-100">
                            <dt className="text-gray-500">{answer.label}</dt>
                            <dd className="font-medium break-words">
                                {Array.isArray(answer.value) ? (
                                    answer.value.join(", ")
                                ) : String(answer.value).startsWith("/uploads/") ? (
                                    <a href={imageUrl(answer.value)} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
                                        View uploaded file
                                    </a>
                                ) : (
                                    answer.value
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>

                <Button variant="secondary" className="mt-4" onClick={onClose}>
                    Close
                </Button>
            </div>
        </div>
    );
};

export default ParticipantDetails;
