// Server/utils/dateUtils.js
const { DateTime } = require('luxon'); // You'll need to run: npm install luxon
const config = require('../config');

const getBusinessDate = () => {
    // 1. Get current time in the specific timezone
    const now = DateTime.now().setZone(config.timezone);

    // 2. Extract the current hour
    const hour = now.hour;

    // 3. Logic: If it's between 12:00 AM and 1:00 AM (00:00 - 00:59)
    // it belongs to the previous calendar day.
    if (hour < config.closingHour) {
        return now.minus({ days: 1 }).toFormat('yyyy-MM-dd');
    }

    // 4. Otherwise, it's the current calendar day
    return now.toFormat('yyyy-MM-dd');
};

module.exports = { getBusinessDate };