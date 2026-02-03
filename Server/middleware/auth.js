// Server/middleware/auth.js
const config = require('../config');

const authenticate = (req, res, next) => {
    // We will expect credentials in the headers for simplicity
    const { username, password } = req.headers;

    const user = config.users.find(
        (u) => u.username === username && u.password === password
    );

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    // Attach user info to the request for use in routes
    req.user = user;
    next();
};

const authorizeOwner = (req, res, next) => {
    if (req.user.role !== 'Owner') {
        return res.status(403).json({ message: "Access denied. Owners only." });
    }
    next();
};

module.exports = { authenticate, authorizeOwner };