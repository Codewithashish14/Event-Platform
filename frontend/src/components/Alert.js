const STYLES = {
    error: "bg-red-50 text-red-700 border-red-200",
    success: "bg-green-50 text-green-700 border-green-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
};

// Shows a message box. Shows nothing when there is no message.
const Alert = ({ type = "info", children }) => {
    if (!children) return null;

    return (
        <div role="alert" className={`border rounded-lg p-3 mb-4 text-sm ${STYLES[type]}`}>
            {children}
        </div>
    );
};

export default Alert;
