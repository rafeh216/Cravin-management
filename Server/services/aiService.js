// Server/services/aiService.js
const { GoogleGenerativeAI } = require("@google/generative-ai"); // Run: npm install @google/generative-ai

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateInsights = async (financialData) => {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
    As a restaurant financial consultant, analyze this month's performance:
    - Total Sales: $${financialData.totalSales}
    - Total Expenses: $${financialData.totalExpenses}
    - Net Profit: $${financialData.netProfit}
    - Monthly Breakeven: $${financialData.breakevenValue}
    - Profit Status: ${financialData.status}

    Provide 3 concise, actionable insights to improve profitability or maintain growth.
  `;

    const result = await model.generateContent(prompt);
    return result.response.text();
};

module.exports = { generateInsights };