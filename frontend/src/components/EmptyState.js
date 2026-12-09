// Shown when a list has nothing in it yet. "children" is usually a button.
const EmptyState = ({ title, message, children }) => {
    return (
        <div className="text-center border-2 border-dashed border-gray-300 rounded-lg p-8 bg-white">
            <h3 className="font-bold text-lg">{title}</h3>
            <p className="text-gray-500 text-sm mt-1 mb-4">{message}</p>
            {children}
        </div>
    );
};

export default EmptyState;
