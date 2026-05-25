const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS so port 5500 can freely talk to port 3000
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Local Array Storage
let expensesDatabase = [];

// API 1: Fetch and Mathematically Calculate Data
app.get('/api/expenses', (req, res) => {
    let totalSpentBase = 0.0;
    let categoryTotals = { Food: 0.0, Transport: 0.0, Utilities: 0.0, Entertainment: 0.0, Shopping: 0.0 };

    expensesDatabase.forEach(item => {
        const amt = parseFloat(item.amount);
        if (!isNaN(amt)) {
            totalSpentBase += amt;
            if (categoryTotals[item.category] !== undefined) {
                categoryTotals[item.category] += amt;
            }
        }
    });

    res.json({
        expenses: expensesDatabase,
        totalSpentBase: totalSpentBase,
        categoryTotals: categoryTotals
    });
});

// API 2: Ingest Data safely
app.post('/api/expenses', (req, res) => {
    try {
        const { amount, category, note, isRecurring } = req.body;
        
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({ success: false, error: "Invalid Amount Value" });
        }

        const newExpense = {
            id: Date.now().toString(),
            amount: parsedAmount,
            category: category,
            note: note + (isRecurring ? ' [🔄 Recurring]' : ''),
            date: new Date()
        };

        expensesDatabase.unshift(newExpense);
        res.json({ success: true, message: "Secured Successfully" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Fallback Route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Core Server Absolute Engine running on http://localhost:${PORT}`);
});