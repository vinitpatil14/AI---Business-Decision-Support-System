const express = require('express');
const { prisma } = require('../services/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/dashboard
router.get('/dashboard', authenticateToken, async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // 1. Core counters
    const totalSalesObj = await prisma.sale.aggregate({
      where: { createdAt: { gte: thirtyDaysAgo } },
      _sum: { totalAmount: true },
      _count: { id: true }
    });
    const sales30Days = totalSalesObj._sum.totalAmount || 0;
    const salesCount30Days = totalSalesObj._count.id || 0;

    const lowStockCount = await prisma.inventory.count({
      where: {
        quantity: { lte: prisma.inventory.fields.minStockLevel }
      }
    });

    const customersCount = await prisma.customer.count();

    const totalExpensesObj = await prisma.expense.aggregate({
      where: {
        date: { gte: thirtyDaysAgo },
        status: { in: ['APPROVED', 'PENDING'] }
      },
      _sum: { amount: true }
    });
    const expenses30Days = totalExpensesObj._sum.amount || 0;

    // 2. Recent sales (latest 5)
    const recentSales = await prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        items: { include: { product: true } }
      }
    });

    // 3. Weekly sales trends (past 4 weeks)
    const weeklySales = [];
    for (let i = 3; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - (i + 1) * 7);
      const end = new Date();
      end.setDate(end.getDate() - i * 7);

      const sumObj = await prisma.sale.aggregate({
        where: {
          createdAt: { gte: start, lt: end }
        },
        _sum: { totalAmount: true }
      });

      weeklySales.push({
        week: `Week -${i}`,
        amount: sumObj._sum.totalAmount || 0
      });
    }

    // 4. Sales by product category
    const salesByCategory = [];
    const categories = await prisma.category.findMany({
      include: {
        products: {
          include: {
            saleItems: true
          }
        }
      }
    });

    for (const cat of categories) {
      let catTotal = 0;
      for (const prod of cat.products) {
        const prodSum = prod.saleItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        catTotal += prodSum;
      }
      salesByCategory.push({
        category: cat.name,
        value: catTotal
      });
    }

    // 5. Expenses by category
    const expensesByCategory = await prisma.expense.groupBy({
      by: ['category'],
      where: {
        status: { in: ['APPROVED', 'PENDING'] }
      },
      _sum: { amount: true }
    });

    const formattedExpensesByCategory = expensesByCategory.map(item => ({
      category: item.category,
      value: item._sum.amount || 0
    }));

    res.json({
      metrics: {
        sales30Days,
        salesCount30Days,
        lowStockCount,
        customersCount,
        expenses30Days
      },
      recentSales,
      weeklySales,
      salesByCategory,
      expensesByCategory: formattedExpensesByCategory
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
