import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { apiRequest } from "../utils/api";
import { loginAdmin } from "../utils/adminSlice";
import { validateLogin } from "../utils/validateForm";
import InputField from "./InputField";
import Button from "./Button";
import Alert from "./Alert";

// Separate login page for the platform owner
const AdminLogin = () => {
    const [values, setValues] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const clientErrors = validateLogin(values);
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) return;

        setSubmitting(true);
        try {
            const data = await apiRequest("/api/admin/login", { method: "POST", body: values });
            dispatch(loginAdmin(data));
            navigate("/admin");
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
                <p className="text-xs uppercase tracking-widest text-indigo-600 font-semibold">EventPlatform</p>
                <h1 className="text-2xl font-bold mb-4">Admin login</h1>
                <Alert type="error">{formError}</Alert>

                <form onSubmit={handleSubmit} noValidate>
                    <InputField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
                    <InputField label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} />
                    <Button type="submit" className="w-full" disabled={submitting}>
                        {submitting ? "Logging in..." : "Login"}
                    </Button>
                </form>

                <p className="text-xs text-center mt-4 text-gray-500">
                    <Link to="/login">Organization login</Link>
                </p>
            </div>
        </div>
    );
};

export default AdminLogin;
