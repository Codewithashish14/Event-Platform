import Icon from "./Icon";

// A real-looking "Choose file" button.
// The browser's own file input cannot be styled, so we hide it and style its <label> instead.
// Clicking the label opens the file window. Keyboard users can still reach the hidden input.
const FilePicker = ({ label, buttonText = "Choose file", fileName = "", accept, multiple = false, disabled = false, onChange }) => {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <label
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500 ${
                    disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-gray-50 hover:border-gray-400"
                }`}
            >
                <Icon name="upload" className="w-4 h-4" />
                {buttonText}
                <input type="file" className="sr-only" aria-label={label} accept={accept} multiple={multiple} disabled={disabled} onChange={onChange} />
            </label>
            <span className="text-sm text-gray-500">{fileName || "No file chosen"}</span>
        </div>
    );
};

export default FilePicker;
