const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// --- 📱 MOBILE ACCESS CONFIGURATION ---
// This allows your phone to talk to your laptop across the Wi-Fi network
app.use(cors({
    origin: '*', // Allows any device on your network to connect
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'username', 'password']
}));

app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// Routes
app.use('/api/expenses', require('./Server/routes/expenseRoutes'));
app.use('/api/sales', require('./Server/routes/salesRoutes'));
app.use('/api/analytics', require('./Server/routes/analyticsRoutes'));

// Root Route
app.get('/', (req, res) => {
    res.send("Cravin' Buns API is Running...");
});

const PORT = process.env.PORT || 5000;
// Note: You can also use app.listen(PORT, '0.0.0.0'...) to force listening on all network interfaces
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Local Network Access: http://YOUR_LAPTOP_IP:${PORT}`);
});