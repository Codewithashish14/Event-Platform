import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { apiRequest } from "../utils/api";
import { loginUser } from "../utils/authSlice";
import { validateSignup } from "../utils/validateForm";
import InputField from "./InputField";
import Button from "./Button";
import Alert from "./Alert";
import FilePicker from "./FilePicker";

const Signup = () => {
    const [values, setValues] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        description: "",
    });
    const [logo, setLogo] = useState(null);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file && (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)) {
            setErrors({ ...errors, logo: "Logo must be an image smaller than 2 MB." });
            e.target.value = "";
            return;
        }
        setErrors({ ...errors, logo: "" });
        setLogo(file || null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const clientErrors = validateSignup(values);
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) return;

        // A form with a file must be sent as FormData (not JSON)
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("email", values.email);
        formData.append("phone", values.phone);
        formData.append("password", values.password);
        formData.append("description", values.description);
        if (logo) formData.append("logo", logo);

        setSubmitting(true);
        try {
            const data = await apiRequest("/api/auth/register", { method: "POST", body: formData, isFormData: true });
            dispatch(loginUser(data));
            navigate("/dashboard");
        } catch (err) {
            setErrors(err.errors);
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto bg-white border border-gray-200 rounded-lg shadow-sm p-6 mt-8">
            <h1 className="text-2xl font-bold mb-4">Create your organization account</h1>
            <Alert type="error">{formError}</Alert>

            <form onSubmit={handleSubmit} noValidate>
                <InputField label="Organization name" name="name" value={values.name} onChange={handleChange} error={errors.name} />
                <InputField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
                <InputField label="Phone" name="phone" type="tel" value={values.phone} onChange={handleChange} error={errors.phone} />
                <InputField label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} />
                <InputField label="Confirm password" name="confirmPassword" type="password" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
                <InputField label="Description (optional)" name="description" as="textarea" value={values.description} onChange={handleChange} error={errors.description} />

                <div className="mb-4">
                    <p className="block text-sm font-medium mb-1">Logo (optional)</p>
                    <FilePicker label="Logo (optional)" buttonText="Choose logo" accept="image/*" onChange={handleLogoChange} fileName={logo ? logo.name : ""} />
                    {errors.logo && <p className="text-red-600 text-sm mt-1">{errors.logo}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? "Creating account..." : "Sign Up"}
                </Button>
            </form>

            <p className="text-sm text-center mt-4">
                Already have an account?{" "}
                <Link to="/login" className="text-indigo-600 underline">
                    Login
                </Link>
            </p>
        </div>
    );
};

export default Signup;
