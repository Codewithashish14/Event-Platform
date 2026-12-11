import { formatDate } from "../utils/formatters";

// Bar chart: registrations per day. Made with plain divs, no chart library needed.
const RegistrationsChart = ({ data }) => {
    const total = data.reduce((sum, day) => sum + day.count, 0);

    if (total === 0) {
        return <p className="text-sm text-gray-500">The chart will appear after the first registration.</p>;
    }

    const maxCount = Math.max(...data.map((day) => day.count));

    return (
        <figure>
            <div role="img" aria-label={`Registrations per day, ${total} in total`} className="flex items-end justify-center gap-1.5 h-40 border-b border-gray-200">
                {data.map((day) => (
                    <div key={day.date} className="flex-1 max-w-12 flex flex-col justify-end h-full group relative" title={`${formatDate(day.date)}: ${day.count}`}>
                        <span className="text-[10px] text-center text-gray-500 opacity-0 group-hover:opacity-100">{day.count}</span>
                        <div
                            className="bg-indigo-500 hover:bg-indigo-600 rounded-t"
                            style={{ height: `${(day.count / maxCount) * 85}%`, minHeight: day.count > 0 ? "4px" : "0" }}
                        ></div>
                    </div>
                ))}
            </div>
            <figcaption className="flex justify-between text-xs text-gray-500 mt-1">
                <span>{formatDate(data[0].date)}</span>
                <span>{formatDate(data[data.length - 1].date)}</span>
            </figcaption>
        </figure>
    );
};

export default RegistrationsChart;
