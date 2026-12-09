const STYLES = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700",
    secondary: "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
};

// <Button variant="danger" onClick={...}>Delete</Button>
const Button = ({ variant = "primary", type = "button", className = "", children, ...rest }) => {
    return (
        <button
            type={type}
            className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${STYLES[variant]} ${className}`}
            {...rest}
        >
            {children}
        </button>
    );
};

export default Button;
