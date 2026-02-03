// Server/config.js
const config = {
    // Hardcoded Credentials
    users: [
        { name: "Wasim", username: "Wasim", password: "Billa332", role: "Owner" },
        { name: "Team", username: "Cravin' Buns", password: "Cravin123", role: "Staff" }
    ],

    monthlyBreakeven: 5000,
    timezone: "Asia/Karachi", // Adjust to your specific region

    // Business Hours
    openingHour: 11, // 11:00 AM
    closingHour: 3   // 1:00 AM (Next Day)
};

module.exports = config;