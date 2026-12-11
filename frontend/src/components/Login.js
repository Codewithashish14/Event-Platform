import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import { apiRequest } from "../utils/api";
import { loginUser } from "../utils/authSlice";
import { validateLogin } from "../utils/validateForm";
import InputField from "./InputField";
import Button from "./Button";
import Alert from "./Alert";

const Login = () => {
    const [values, setValues] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const clientErrors = validateLogin(values);
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) return;

        setSubmitting(true);
        try {
            const data = await apiRequest("/api/auth/login", { method: "POST", body: values });
            dispatch(loginUser(data));
            navigate("/dashboard");
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-lg shadow-sm p-6 mt-8">
            <h1 className="text-2xl font-bold mb-4">Login</h1>
            <Alert type="error">
                {formError || (searchParams.get("deactivated") && "Your account has been deactivated. Please contact the platform admin.")}
            </Alert>

            <form onSubmit={handleSubmit} noValidate>
                <InputField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
                <InputField label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} />
                <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? "Logging in..." : "Login"}
                </Button>
            </form>

            <p className="text-sm text-center mt-4">
                New here?{" "}
                <Link to="/signup" className="text-indigo-600 underline">
                    Create an organization account
                </Link>
            </p>
            <p className="text-xs text-center mt-3 text-gray-500">
                <Link to="/admin/login">Platform admin login</Link>
            </p>
        </div>
    );
};

export default Login;
