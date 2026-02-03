const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { authenticate, authorizeOwner } = require('../middleware/auth');
const { getBusinessDate } = require('../utils/dateUtils');

// 1. POST: Add a new expense (Includes Backdating & Monthly Bulk)
router.post('/add', authenticate, async (req, res) => {
    try {
        const {
            expenseName,
            amount,
            category,
            recordedBy,
            paymentMethod,
            customDate,
            isMonthly
        } = req.body;

        let finalDate = getBusinessDate();
        let finalSignature = "";

        // --- 🔒 OWNER PRIVILEGE: BACKDATING & BULK ---
        if (req.user.role === 'Owner') {
            finalSignature = req.user.name;

            // Handle custom date if provided (e.g., "2025-12-15")
            if (customDate) {
                finalDate = customDate;
            }

            // Handle Monthly Bulk (Saves as "YYYY-MM" to catch all in analytics)
            if (isMonthly && customDate) {
                finalDate = customDate.slice(0, 7);
            }
        } else {
            // STAFF: Force standard logic
            if (!recordedBy || recordedBy.trim() === "") {
                return res.status(400).json({ message: "Signature Required." });
            }
            finalSignature = recordedBy;
        }

        const newExpense = new Expense({
            expenseName,
            amount,
            category,
            recordedBy: finalSignature,
            paymentMethod,
            businessDate: finalDate,
            // Ensure schema includes isMonthly field
            isMonthly: req.user.role === 'Owner' ? (isMonthly || false) : false
        });

        await newExpense.save();
        res.status(201).json({ message: "Entry Secured in Vault", data: newExpense });
    } catch (error) {
        res.status(500).json({ message: "Error saving expense", error: error.message });
    }
});

// 2. GET: View expenses (Owner sees all/filtered, Staff sees today only)
router.get('/all', authenticate, async (req, res) => {
    try {
        const { date } = req.query;
        const today = getBusinessDate();
        let query = {};

        if (req.user.role === 'Owner') {
            if (date) query.businessDate = date;
        } else {
            query.businessDate = today;
        }

        const expenses = await Expense.find(query).sort({ createdAt: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: "Error fetching expenses", error: error.message });
    }
});

// 3. DELETE: Remove an expense (OWNER ONLY)
router.delete('/:id', authenticate, authorizeOwner, async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.json({ message: "Expense deleted by Owner" });
    } catch (error) {
        res.status(500).json({ message: "Delete failed", error: error.message });
    }
});

module.exports = router; 