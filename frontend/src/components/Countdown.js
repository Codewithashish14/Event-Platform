import { useState, useEffect } from "react";

// Time left until the event starts. Shows nothing once the event has started.
const getTimeLeft = (date, startTime) => {
    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes] = (startTime || "00:00").split(":").map(Number);
    const difference = new Date(year, month - 1, day, hours, minutes) - new Date();

    if (difference <= 0) return null;

    return {
        Days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        Hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        Minutes: Math.floor((difference / (1000 * 60)) % 60),
        Seconds: Math.floor((difference / 1000) % 60),
    };
};

// tone="light": for dark backgrounds (white boxes). tone="dark": for light backgrounds (tinted boxes).
const Countdown = ({ date, startTime, tone = "light", className = "" }) => {
    const [timeLeft, setTimeLeft] = useState(getTimeLeft(date, startTime));

    useEffect(() => {
        const timer = setInterval(() => setTimeLeft(getTimeLeft(date, startTime)), 1000);
        return () => clearInterval(timer); // stop the timer when the page closes
    }, [date, startTime]);

    if (!timeLeft) return null;

    return (
        <div className={`flex gap-3 ${className}`} aria-label="Time left until the event starts">
            {Object.entries(timeLeft).map(([unit, value]) => (
                <div
                    key={unit}
                    className={`w-16 sm:w-20 rounded-xl py-3 text-center ${
                        tone === "light" ? "backdrop-blur bg-white/15 border border-white/20" : "bg-[var(--card)] border border-[var(--border)]"
                    }`}
                >
                    <p className="text-2xl sm:text-3xl font-bold tabular-nums">{String(value).padStart(2, "0")}</p>
                    <p className="text-[10px] sm:text-xs uppercase tracking-wider opacity-80">{unit}</p>
                </div>
            ))}
        </div>
    );
};

export default Countdown;
