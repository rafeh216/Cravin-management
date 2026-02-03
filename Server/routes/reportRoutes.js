// Server/routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const Sales = require('../models/Sales');
const Expense = require('../models/Expense');
const { authenticate, authorizeOwner } = require('../middleware/auth');

router.get('/generate', authenticate, authorizeOwner, async (req, res) => {
    try {
        const { startDate, endDate } = req.query; // Expecting YYYY-MM-DD

        const sales = await Sales.find({
            businessDate: { $gte: startDate, $lte: endDate }
        }).sort({ businessDate: 1 });

        const expenses = await Expense.find({
            businessDate: { $gte: startDate, $lte: endDate }
        }).sort({ businessDate: 1 });

        const totalSales = sales.reduce((sum, s) => sum + s.totalSales, 0);
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

        res.json({
            summary: {
                totalSales,
                totalExpenses,
                netProfit: totalSales - totalExpenses
            },
            details: { sales, expenses }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;