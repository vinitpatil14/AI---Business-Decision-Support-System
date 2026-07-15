const express = require('express');
const { prisma } = require('../services/db');
const { authenticateToken } = require('../middleware/auth');
const aiService = require('../services/aiService');

const router = express.Router();

// POST /api/ai/forecast
router.post('/forecast', authenticateToken, async (req, res, next) => {
  try {
    // 1. Gather last 4 weeks of sales trends
    const weeklySales = [];
    for (let i = 3; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - (i + 1) * 7);
      const end = new Date();
      end.setDate(end.getDate() - i * 7);

      const sumObj = await prisma.sale.aggregate({
        where: { createdAt: { gte: start, lt: end } },
        _sum: { totalAmount: true }
      });
      weeklySales.push({
        week: `Week -${i}`,
        amount: sumObj._sum.totalAmount || 0
      });
    }

    // 2. Generate report
    const forecastReport = await aiService.generateSalesForecast(weeklySales);

    // 3. Log to AILog table
    await prisma.aILog.create({
      data: {
        prompt: 'Generate Sales Forecast based on weekly sales history',
        response: forecastReport,
        moduleContext: 'SalesForecast'
      }
    });

    res.json({ report: forecastReport });
  } catch (error) {
    next(error);
  }
});

// POST /api/ai/restock
router.post('/restock', authenticateToken, async (req, res, next) => {
  try {
    // 1. Gather low stock items (quantity <= minStockLevel)
    const lowStockItems = await prisma.inventory.findMany({
      where: {
        quantity: { lte: prisma.inventory.fields.minStockLevel }
      },
      include: {
        product: {
          include: {
            supplier: true
          }
        }
      }
    });

    // 2. Generate report
    const restockReport = await aiService.generateRestockRecommendations(lowStockItems);

    // 3. Log to AILog
    await prisma.aILog.create({
      data: {
        prompt: 'Generate restocking report for low stock items',
        response: restockReport,
        moduleContext: 'InventoryRestock'
      }
    });

    res.json({ report: restockReport });
  } catch (error) {
    next(error);
  }
});

// POST /api/ai/expenses
router.post('/expenses', authenticateToken, async (req, res, next) => {
  try {
    // 1. Gather recent expenses (last 20 entries)
    const recentExpenses = await prisma.expense.findMany({
      take: 20,
      orderBy: { date: 'desc' }
    });

    // 2. Generate report
    const anomalyReport = await aiService.generateExpenseReport(recentExpenses);

    // 3. Log to AILog
    await prisma.aILog.create({
      data: {
        prompt: 'Audit recent expenses for anomalies and spikes',
        response: anomalyReport,
        moduleContext: 'ExpenseAnomaly'
      }
    });

    res.json({ report: anomalyReport });
  } catch (error) {
    next(error);
  }
});

// GET /api/ai/logs (Retrieve historical logs)
router.get('/logs', authenticateToken, async (req, res, next) => {
  try {
    const logs = await prisma.aILog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 15
    });
    res.json(logs);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
