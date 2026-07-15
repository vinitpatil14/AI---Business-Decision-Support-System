const express = require('express');
const { prisma, logAction } = require('../services/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/finance/expenses
router.get('/expenses', authenticateToken, async (req, res, next) => {
  try {
    const expenses = await prisma.expense.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
});

// POST /api/finance/expenses
router.post('/expenses', authenticateToken, async (req, res, next) => {
  try {
    const { category, amount, description, date } = req.body;

    if (!category || !amount) {
      return res.status(400).json({ error: 'Category and amount are required' });
    }

    const expenseAmt = parseFloat(amount);
    const parsedDate = date ? new Date(date) : new Date();

    // High expense check - auto flag if amount > $3000
    const needsApproval = expenseAmt >= 3000;
    const status = needsApproval ? 'PENDING' : 'APPROVED';

    const expense = await prisma.expense.create({
      data: {
        category,
        amount: expenseAmt,
        description,
        date: parsedDate,
        status
      }
    });

    await logAction(req.user.id, 'CREATE_EXPENSE', 'Expense', expense.id);

    if (needsApproval) {
      await prisma.notification.create({
        data: {
          message: `Approval Needed: A high expense of $${expenseAmt.toFixed(2)} under category "${category}" has been recorded and requires manager review.`,
          type: 'High Expense'
        }
      });
    }

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
});

// PUT /api/finance/expenses/:id/approve
router.put('/expenses/:id/approve', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { approve } = req.body; // true or false

    const newStatus = approve ? 'APPROVED' : 'REJECTED';

    const expense = await prisma.expense.update({
      where: { id },
      data: { status: newStatus }
    });

    await logAction(req.user.id, `${newStatus}_EXPENSE`, 'Expense', id);
    res.json(expense);
  } catch (error) {
    next(error);
  }
});

// GET /api/finance/profitability
router.get('/profitability', authenticateToken, async (req, res, next) => {
  try {
    // 1. Total revenue
    const sales = await prisma.sale.findMany({
      select: { totalAmount: true }
    });
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);

    // 2. Total cost of goods sold (COGS)
    const saleItems = await prisma.saleItem.findMany({
      include: { product: true }
    });
    const cogs = saleItems.reduce((sum, item) => sum + (item.quantity * item.product.cost), 0);

    // 3. Operating expenses (excluding rejected)
    const expenses = await prisma.expense.findMany({
      where: { status: { in: ['APPROVED', 'PENDING'] } },
      select: { amount: true }
    });
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    const grossProfit = totalRevenue - cogs;
    const netProfit = grossProfit - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    res.json({
      totalRevenue,
      cogs,
      grossProfit,
      totalExpenses,
      netProfit,
      profitMargin: parseFloat(profitMargin.toFixed(2))
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
