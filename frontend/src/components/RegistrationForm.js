import { useState } from "react";
import { useNavigate } from "react-router";
import { apiRequest } from "../utils/api";
import { validateAnswers } from "../utils/validateForm";
import SectionShell from "./SectionShell";
import FieldInput from "./FieldInput";
import Alert from "./Alert";
import Icon from "./Icon";

// The public registration form. It is built from the fields the organizer chose.
const RegistrationForm = ({ event, template = "classic", index = 1, isPreview = false }) => {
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
        <SectionShell template={template} index={index} id="register" title="Register">
            <div className="max-w-2xl mx-auto">
                {isPreview && <Alert type="info">Preview mode: the form is shown but registration is turned off.</Alert>}

                {!isOpen ? (
                    <Alert type="info">{message}</Alert>
                ) : (
                    <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8 shadow-sm">
                        <p className="flex items-center gap-2 text-sm font-medium mb-5 text-[var(--primary)]">
                            <Icon name="users" className="w-4 h-4" />
                            {seatsRemaining} seats remaining
                        </p>
                        <Alert type="error">{formError}</Alert>

                        <fieldset className="mb-6" disabled={disabled}>
                            <legend className="block text-sm font-semibold mb-3">1. Choose your ticket *</legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {event.ticketCategories.map((ticket) => {
                                    const selected = String(ticket.id) === String(ticketCategoryId);
                                    return (
                                        <label
                                            key={ticket.id}
                                            className={`flex items-center justify-between rounded-xl border-2 p-4 text-sm ${
                                                ticket.remaining === 0 ? "opacity-50" : "cursor-pointer hover:shadow-sm"
                                            } ${selected ? "border-[var(--primary)] bg-[var(--tint)]" : "border-[var(--border)]"}`}
                                        >
                                            <span className="flex items-center gap-3">
                                                <input
                                                    type="radio"
                                                    name="ticketCategoryId"
                                                    value={ticket.id}
                                                    disabled={ticket.remaining === 0}
                                                    checked={selected}
                                                    onChange={(e) => setTicketCategoryId(e.target.value)}
                                                />
                                                <span className="font-semibold">{ticket.name}</span>
                                            </span>
                                            <span className="opacity-70">{ticket.remaining === 0 ? "Sold out" : `${ticket.remaining} left`}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            {errors.ticketCategoryId && <p className="text-red-600 text-sm mt-2">{errors.ticketCategoryId}</p>}
                        </fieldset>

                        <p className="text-sm font-semibold mb-3">2. Your details</p>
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
                            className="w-full mt-2 px-4 py-3 rounded-xl text-white font-semibold cursor-pointer shadow-md bg-[var(--primary)] hover:bg-[var(--primary-dark)] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submitting ? "Registering..." : "Register now"}
                        </button>
                        <p className="text-xs text-center opacity-60 mt-3">Free registration. You will get a confirmation email and a ticket with a QR code.</p>
                    </form>
                )}
            </div>
        </SectionShell>
    );
};

export default RegistrationForm;
