import { useState } from "react";
import { useNavigate } from "react-router";
import { apiRequest } from "../utils/api";
import { validateAnswers } from "../utils/validateForm";
import FieldInput from "./FieldInput";
import Alert from "./Alert";

// The public registration form. It is built from the fields the organizer chose.
const RegistrationForm = ({ event, theme, isPreview = false }) => {
    const [answers, setAnswers] = useState({}); // { fieldId: value }
    const [ticketCategoryId, setTicketCategoryId] = useState("");
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const { isOpen, message, seatsRemaining } = event.registration;
    const disabled = isPreview || submitting;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const clientErrors = validateAnswers(event.formFields, answers);
        if (!ticketCategoryId) clientErrors.ticketCategoryId = "Please choose a ticket.";
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) return;

        setSubmitting(true);
        try {
            const data = await apiRequest(`/api/public/events/${event.slug}/register`, {
                method: "POST",
                body: { ticketCategoryId: Number(ticketCategoryId), answers },
            });
            navigate(`/event/${event.slug}/confirmation/${data.registrationCode}`);
        } catch (err) {
            setErrors(err.errors);
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section id="register" className="max-w-2xl mx-auto my-10 px-4">
            <h2 className="text-2xl font-bold mb-2" style={{ color: theme.primaryColor }}>
                Register
            </h2>

            {isPreview && <Alert type="info">Preview mode: the form is shown but registration is turned off.</Alert>}

            {!isOpen ? (
                <Alert type="info">{message}</Alert>
            ) : (
                <form onSubmit={handleSubmit} noValidate className="border border-gray-200 rounded-lg p-5 bg-white text-gray-800">
                    <p className="text-sm text-gray-600 mb-4">{seatsRemaining} seats remaining</p>
                    <Alert type="error">{formError}</Alert>

                    <fieldset className="mb-5" disabled={disabled}>
                        <legend className="block text-sm font-medium mb-2">Choose your ticket *</legend>
                        {event.ticketCategories.map((ticket) => (
                            <label
                                key={ticket.id}
                                className={`flex items-center justify-between border rounded-lg p-3 mb-2 text-sm ${
                                    ticket.remaining === 0 ? "opacity-50" : "cursor-pointer"
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        name="ticketCategoryId"
                                        value={ticket.id}
                                        disabled={ticket.remaining === 0}
                                        checked={String(ticket.id) === String(ticketCategoryId)}
                                        onChange={(e) => setTicketCategoryId(e.target.value)}
                                    />
                                    {ticket.name}
                                </span>
                                <span className="text-gray-500">{ticket.remaining === 0 ? "Sold out" : `${ticket.remaining} left`}</span>
                            </label>
                        ))}
                        {errors.ticketCategoryId && <p className="text-red-600 text-sm">{errors.ticketCategoryId}</p>}
                    </fieldset>

                    {event.formFields.map((field) => (
                        <FieldInput
                            key={field.id}
                            field={field}
                            value={answers[field.id]}
                            onChange={(value) => setAnswers({ ...answers, [field.id]: value })}
                            error={errors[field.id]}
                            disabled={disabled}
                        />
                    ))}

                    <button
                        type="submit"
                        disabled={disabled}
                        className="w-full px-4 py-3 rounded-lg text-white font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ backgroundColor: theme.primaryColor }}
                    >
                        {submitting ? "Registering..." : "Register now"}
                    </button>
                </form>
            )}
        </section>
    );
};

export default RegistrationForm;
