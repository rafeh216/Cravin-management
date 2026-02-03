const express = require('express');
const router = express.Router();
const Sales = require('../models/Sales');
const Expense = require('../models/Expense');
const { authenticate, authorizeOwner } = require('../middleware/auth');

// GET: Monthly Financial Overview
router.get('/monthly-overview', authenticate, authorizeOwner, async (req, res) => {
    try {
        // 1. DYNAMIC MONTH: Use query param or default to current month
        const selectedMonth = req.query.month || new Date().toISOString().slice(0, 7);

        // 2. Fetch Data concurrently (Settings removed)
        const [salesData, expenseData] = await Promise.all([
            Sales.find({ businessDate: { $regex: `^${selectedMonth}` } }),
            Expense.find({ businessDate: { $regex: `^${selectedMonth}` } })
        ]);

        // 3. Core Metrics Calculation
        const totalSales = salesData.reduce((sum, item) => sum + item.totalSales, 0);
        const totalExpenses = expenseData.reduce((sum, item) => sum + item.amount, 0);
        const netProfit = totalSales - totalExpenses;

        // 4. Daily Trends Logic (Grouped by Day)
        const dailyMap = {};

        // Initialize dailyMap for all days in the selected month to ensure the graph isn't empty
        salesData.forEach(sale => {
            const day = sale.businessDate.split('-')[2];
            if (!dailyMap[day]) dailyMap[day] = { sales: 0, expenses: 0 };
            dailyMap[day].sales += sale.totalSales;
        });

        expenseData.forEach(exp => {
            const day = exp.businessDate.split('-')[2];
            if (!dailyMap[day]) dailyMap[day] = { sales: 0, expenses: 0 };
            dailyMap[day].expenses += exp.amount;
        });

        const dailyTrends = Object.keys(dailyMap)
            .sort()
            .map(day => ({
                day: parseInt(day), // Convert to number for better graph scaling
                sales: dailyMap[day].sales,
                expenses: dailyMap[day].expenses
            }));

        // 5. Payment Distribution Logic
        const methodMap = {};
        expenseData.forEach(exp => {
            const method = exp.paymentMethod || 'Other';
            methodMap[method] = (methodMap[method] || 0) + exp.amount;
        });

        const methodDistribution = Object.keys(methodMap).map(method => ({
            name: method.toUpperCase(),
            value: methodMap[method]
        }));

        res.json({
            month: selectedMonth,
            metrics: {
                totalSales,
                totalExpenses,
                netProfit,
                status: netProfit >= 0 ? "PROFITABLE" : "LOSS"
            },
            dailyTrends: dailyTrends.length > 0 ? dailyTrends : [{ day: 0, sales: 0, expenses: 0 }],
            methodDistribution: methodDistribution.length > 0 ? methodDistribution : [{ name: 'N/A', value: 1 }]
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;