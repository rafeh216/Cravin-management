const mongoose = require('mongoose');

const SalesSchema = new mongoose.Schema({
    totalSales: { type: Number, required: true },
    businessDate: { type: String, required: true },
    recordedBy: { type: String, required: true },
    isLocked: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sales', SalesSchema);