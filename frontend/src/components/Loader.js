// Loading spinner
const Loader = ({ text = "Loading..." }) => {
    return (
        <div className="flex flex-col items-center justify-center p-10 text-gray-500">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="mt-3 text-sm">{text}</p>
        </div>
    );
};

export default Loader;
