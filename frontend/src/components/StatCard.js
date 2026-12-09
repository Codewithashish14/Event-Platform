// A small box with a big number
const StatCard = ({ label, value }) => {
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
    );
};

export default StatCard;
