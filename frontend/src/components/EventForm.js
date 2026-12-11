import { useState } from "react";
import { EVENT_CATEGORIES, EMPTY_EVENT } from "../utils/constants";
import { validateEventForm } from "../utils/validateForm";
import InputField from "./InputField";
import ImageUpload from "./ImageUpload";
import GalleryUpload from "./GalleryUpload";
import Button from "./Button";
import Alert from "./Alert";

const STEP_TITLES = ["Basic details", "Date & venue", "Media & contact"];

// Which fields belong to which step
const STEP_FIELDS = [
    ["name", "category", "description"],
    ["date", "startTime", "endTime", "mode", "venue"],
    ["organizerName", "contactEmail", "contactPhone", "bannerUrl", "logoUrl", "images", "videoUrl"],
];

// Keeps only the form fields and turns null (empty database values) into ""
const buildInitialValues = (initialValues) => {
    const result = { ...EMPTY_EVENT };
    Object.keys(EMPTY_EVENT).forEach((key) => {
        if (initialValues[key] !== null && initialValues[key] !== undefined) result[key] = initialValues[key];
    });
    result.images = [...result.images];
    return result;
};

// Used for both "Create event" (stepByStep = true, 3 small steps)
// and "Edit event" (stepByStep = false, everything on one page).
const EventForm = ({ initialValues, onSubmit, submitLabel, stepByStep = false }) => {
    const [values, setValues] = useState(buildInitialValues(initialValues));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [step, setStep] = useState(0);

    const isLastStep = step === STEP_TITLES.length - 1;
    const showStep = (index) => !stepByStep || step === index;

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    const findStepWithError = (errorList) => STEP_FIELDS.findIndex((fields) => fields.some((name) => errorList[name]));

    const handleNext = () => {
        const stepErrors = {};
        const allErrors = validateEventForm(values);
        STEP_FIELDS[step].forEach((name) => {
            if (allErrors[name]) stepErrors[name] = allErrors[name];
        });

        setErrors(stepErrors);
        if (Object.keys(stepErrors).length === 0) setStep(step + 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        // In step-by-step mode the Enter key / button only moves to the next step
        if (stepByStep && !isLastStep) return handleNext();

        const clientErrors = validateEventForm(values);
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) {
            if (stepByStep) setStep(findStepWithError(clientErrors));
            return;
        }

        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (err) {
            setErrors(err.errors);
            setFormError(err.message);
            if (stepByStep && findStepWithError(err.errors) >= 0) setStep(findStepWithError(err.errors));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            {stepByStep && (
                <ol className="flex gap-2 mb-6 text-sm">
                    {STEP_TITLES.map((title, index) => (
                        <li
                            key={title}
                            className={`flex-1 text-center p-2 rounded-lg ${
                                index === step ? "bg-indigo-600 text-white" : index < step ? "bg-indigo-100" : "bg-gray-100"
                            }`}
                        >
                            {index + 1}. {title}
                        </li>
                    ))}
                </ol>
            )}

            <Alert type="error">{formError}</Alert>

            {showStep(0) && (
                <div>
                    <InputField label="Event name" name="name" value={values.name} onChange={handleChange} error={errors.name} />
                    <InputField label="Category" name="category" as="select" value={values.category} onChange={handleChange} error={errors.category}>
                        <option value="">Select a category</option>
                        {EVENT_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </InputField>
                    <InputField label="Description" name="description" as="textarea" value={values.description} onChange={handleChange} error={errors.description} />
                </div>
            )}

            {showStep(1) && (
                <div>
                    <InputField label="Date" name="date" type="date" value={values.date} onChange={handleChange} error={errors.date} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Start time" name="startTime" type="time" value={values.startTime} onChange={handleChange} error={errors.startTime} />
                        <InputField label="End time" name="endTime" type="time" value={values.endTime} onChange={handleChange} error={errors.endTime} />
                    </div>
                    <InputField label="Event type" name="mode" as="select" value={values.mode} onChange={handleChange} error={errors.mode}>
                        <option value="offline">Offline (in person)</option>
                        <option value="online">Online</option>
                    </InputField>
                    <InputField
                        label={values.mode === "online" ? "Meeting link or platform" : "Venue / location"}
                        name="venue"
                        value={values.venue}
                        onChange={handleChange}
                        error={errors.venue}
                    />
                </div>
            )}

            {showStep(2) && (
                <div>
                    <InputField label="Organizer name" name="organizerName" value={values.organizerName} onChange={handleChange} error={errors.organizerName} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Contact email" name="contactEmail" type="email" value={values.contactEmail} onChange={handleChange} error={errors.contactEmail} />
                        <InputField label="Contact phone (optional)" name="contactPhone" type="tel" value={values.contactPhone} onChange={handleChange} error={errors.contactPhone} />
                    </div>
                    <ImageUpload label="Event banner" value={values.bannerUrl} onChange={(url) => setValues({ ...values, bannerUrl: url })} />
                    <ImageUpload label="Event logo" value={values.logoUrl} onChange={(url) => setValues({ ...values, logoUrl: url })} />
                    <GalleryUpload label="More event images" images={values.images} onChange={(images) => setValues({ ...values, images })} />
                    <InputField label="Promotional video link (optional)" name="videoUrl" value={values.videoUrl} onChange={handleChange} error={errors.videoUrl} placeholder="https://www.youtube.com/watch?v=..." />
                </div>
            )}

            <div className="flex justify-between mt-2">
                {stepByStep && step > 0 ? (
                    <Button variant="secondary" onClick={() => setStep(step - 1)}>
                        Back
                    </Button>
                ) : (
                    <span></span>
                )}

                {stepByStep && !isLastStep ? (
                    <Button key="next-button" onClick={handleNext}>
                        Next
                    </Button>
                ) : (
                    <Button key="submit-button" type="submit" disabled={submitting}>
                        {submitting ? "Saving..." : submitLabel}
                    </Button>
                )}
            </div>
        </form>
    );
};

export default EventForm;
