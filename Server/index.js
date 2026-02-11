const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// --- 📱 ACCESS CONFIGURATION ---
// Updated to allow your Render frontend to communicate with this API
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'username', 'password']
}));

app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// --- 📂 ROUTES ---
// Removed './Server/' because this file is already inside the Server directory
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/sales', require('./routes/salesRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// Root Route
app.get('/', (req, res) => {
    res.send("Cravin' Buns API is Running...");
});

// --- 🚀 SERVER START ---
// Render uses the PORT environment variable automatically
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
});