const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    expenseName: { type: String, required: true },
    amount: { type: Number, required: true },
    category: {
        type: String,
        required: true,
        enum: ['Miscellaneous', 'Subscriptions', 'Equipment', 'Marketing', 'Maintenance', 'Salaries', 'Rent', 'Utilities', 'Raw Materials']
    },
    // Updated: paymentMethod now matches your frontend options
    paymentMethod: { type: String, required: true, enum: ['Cash', 'Bank Transfer'] },
    businessDate: { type: String, required: true },
    recordedBy: { type: String, required: true },

    // NEW FIELDS for Owner flexibility:
    entryType: {
        type: String,
        enum: ['Daily', 'Monthly'],
        default: 'Daily'
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Expense', ExpenseSchema);