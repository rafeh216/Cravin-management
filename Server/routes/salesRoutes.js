const express = require('express');
const router = express.Router();
const Sales = require('../models/Sales');
const { authenticate } = require('../middleware/auth');
const { getBusinessDate } = require('../utils/dateUtils');

// 1. POST: Record Sales (Unlocked for all roles)
router.post('/add', authenticate, async (req, res) => {
    try {
        const { totalSales, recordedBy, customDate, isMonthly } = req.body;
        let finalDate = getBusinessDate();
        let finalSignature = "";

        // Hybrid Logic for Signature & Date Selection
        if (req.user.role === 'Owner') {
            finalSignature = req.user.name;
            if (customDate) {
                // Allows Owner to backdate or save as "YYYY-MM"
                finalDate = isMonthly ? customDate.slice(0, 7) : customDate;
            }
        } else {
            // Staff signature logic
            if (!recordedBy || recordedBy.trim() === "") {
                return res.status(400).json({ message: "SIGNATURE REQUIRED: Staff must sign." });
            }
            finalSignature = recordedBy;
            // Staff always defaults to current businessDate (getBusinessDate)
        }

        // --- 🔓 LOCK REMOVED ---
        // Multiple entries for the same date will now be saved as separate documents.
        const newSales = new Sales({
            totalSales: Number(totalSales),
            businessDate: finalDate,
            recordedBy: finalSignature,
            isLocked: false
        });

        await newSales.save();
        res.status(201).json({
            message: `VAULT UPDATED: Entry for ${finalDate} saved successfully.`,
            data: newSales
        });
    } catch (error) {
        res.status(500).json({ message: "VAULT ERROR", error: error.message });
    }
});

// 2. GET: View Sales Ledger (STAFF vs OWNER VISIBILITY)
router.get('/ledger/all', authenticate, async (req, res) => {
    try {
        const { date } = req.query;
        const today = getBusinessDate();
        let query = {};

        // --- 🛡️ ROLE-BASED VISIBILITY LOGIC ---
        if (req.user.role === 'Owner') {
            // OWNER: If a date is provided via picker, filter by it. 
            // Otherwise, show all historical records.
            if (date) {
                query.businessDate = date;
            }
        } else {
            // STAFF: Strictly forced to today's date only. 
            // They cannot bypass this by changing the URL parameters.
            query.businessDate = today;
        }

        const sales = await Sales.find(query).sort({ createdAt: -1 });
        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: "Ledger Sync Error", error: error.message });
    }
});

// 3. GET: Get specific date details (Legacy support)
router.get('/:date', authenticate, async (req, res) => {
    try {
        const sales = await Sales.find({ businessDate: req.params.date });
        if (sales.length === 0) return res.status(404).json({ message: "No data found." });
        res.json(sales);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;