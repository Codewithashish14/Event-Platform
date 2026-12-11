// A Date as text like "2027-03-15", using the server's local time.
const dateToString = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
};

const todayString = () => dateToString(new Date());

module.exports = { dateToString, todayString };
