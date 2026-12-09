// "Today" as text like "2027-03-15", using the server's local time.
const todayString = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
};

module.exports = { todayString };
