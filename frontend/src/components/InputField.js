// One form field: label + input + error message.
// as="input" (default) | "textarea" | "select" (put <option> tags inside as children)
const InputField = ({ label, name, type = "text", as = "input", value, onChange, error, children, ...rest }) => {
    const inputClass = `w-full rounded-lg border px-3 py-2 text-sm bg-white text-gray-900 disabled:bg-gray-100 ${
        error ? "border-red-500" : "border-gray-300"
    }`;

    return (
        <div className="mb-4">
            {label && (
                <label htmlFor={name} className="block text-sm font-medium mb-1">
                    {label}
                </label>
            )}

            {as === "textarea" && (
                <textarea id={name} name={name} value={value} onChange={onChange} rows={4} className={inputClass} {...rest} />
            )}
            {as === "select" && (
                <select id={name} name={name} value={value} onChange={onChange} className={inputClass} {...rest}>
                    {children}
                </select>
            )}
            {as === "input" && (
                <input id={name} name={name} type={type} value={value} onChange={onChange} className={inputClass} {...rest} />
            )}

            {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
        </div>
    );
};

export default InputField;
