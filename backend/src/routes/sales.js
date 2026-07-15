const express = require('express');
const { prisma, logAction } = require('../services/db');
const { authenticateToken } = require('../middleware/auth');
const PDFDocument = require('pdfkit');

const router = express.Router();

// GET /api/sales/customers
router.get('/customers', authenticateToken, async (req, res, next) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(customers);
  } catch (error) {
    next(error);
  }
});

// POST /api/sales/customers (Register new customer)
router.post('/customers', authenticateToken, async (req, res, next) => {
  try {
    const { name, email, phone, address } = req.body;
    if (!name) return res.status(400).json({ error: 'Customer name is required' });

    const customer = await prisma.customer.create({
      data: { name, email, phone, address }
    });

    await logAction(req.user.id, 'CREATE_CUSTOMER', 'Customer', customer.id);
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
});

// GET /api/sales
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const sales = await prisma.sale.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        user: { select: { email: true, employee: { select: { name: true } } } },
        items: { include: { product: true } },
        invoice: true
      }
    });
    res.json(sales);
  } catch (error) {
    next(error);
  }
});

// GET /api/sales/:id
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        user: { select: { email: true, employee: { select: { name: true } } } },
        items: { include: { product: true } },
        invoice: { include: { payments: true } }
      }
    });

    if (!sale) return res.status(404).json({ error: 'Sale record not found' });
    res.json(sale);
  } catch (error) {
    next(error);
  }
});

// POST /api/sales
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { customerId, items, discount, tax, paymentStatus, paymentMethod, transactionRef, partialPaidAmount } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'At least one sale item is required' });
    }

    // Process in a Prisma Transaction
    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const parsedItems = [];

      // 1. Validate stock levels and compute total
      for (const item of items) {
        const prod = await tx.product.findUnique({
          where: { id: parseInt(item.productId) },
          include: { inventory: true }
        });

        if (!prod) throw new Error(`Product with ID ${item.productId} not found`);
        if (prod.inventory.quantity < item.quantity) {
          throw new Error(`Insufficient stock for product "${prod.name}". Available: ${prod.inventory.quantity}, requested: ${item.quantity}`);
        }

        // Deduct stock
        await tx.inventory.update({
          where: { productId: prod.id },
          data: { quantity: prod.inventory.quantity - item.quantity }
        });

        subtotal += prod.price * item.quantity;
        parsedItems.push({
          productId: prod.id,
          quantity: parseInt(item.quantity),
          unitPrice: prod.price,
          name: prod.name,
          sku: prod.sku
        });
      }

      const discVal = parseFloat(discount) || 0;
      const taxVal = parseFloat(tax) || 0;
      const totalAmount = subtotal + taxVal - discVal;

      // 2. Create Sale
      const sale = await tx.sale.create({
        data: {
          customerId: customerId ? parseInt(customerId) : null,
          userId: req.user.id,
          totalAmount,
          tax: taxVal,
          discount: discVal,
          paymentStatus: paymentStatus || 'UNPAID',
          items: {
            create: parsedItems.map(pi => ({
              productId: pi.productId,
              quantity: pi.quantity,
              unitPrice: pi.unitPrice
            }))
          }
        }
      });

      // 3. Create Invoice
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14); // Invoice due in 14 days

      const invoiceNum = `INV-${String(sale.id).padStart(5, '0')}`;
      const invStatus = paymentStatus === 'PAID' ? 'PAID' : 'SENT';

      const invoice = await tx.invoice.create({
        data: {
          saleId: sale.id,
          invoiceNumber: invoiceNum,
          status: invStatus,
          dueDate
        }
      });

      // 4. Record Payment if any
      let payment = null;
      if (paymentStatus === 'PAID') {
        payment = await tx.payment.create({
          data: {
            invoiceId: invoice.id,
            amount: totalAmount,
            paymentMethod: paymentMethod || 'Cash',
            transactionRef: transactionRef || ''
          }
        });
      } else if (paymentStatus === 'PARTIAL' && partialPaidAmount) {
        payment = await tx.payment.create({
          data: {
            invoiceId: invoice.id,
            amount: parseFloat(partialPaidAmount),
            paymentMethod: paymentMethod || 'Cash',
            transactionRef: transactionRef || ''
          }
        });
      }

      return { sale, invoice, payment, parsedItems };
    });

    await logAction(req.user.id, 'CREATE_SALE', 'Sale', result.sale.id);

    // Dynamic stock notifications warning
    for (const pi of result.parsedItems) {
      const dbInv = await prisma.inventory.findUnique({
        where: { productId: pi.productId },
        include: { product: true }
      });
      if (dbInv && dbInv.quantity <= dbInv.minStockLevel) {
        await prisma.notification.create({
          data: {
            message: `Stock warning: Product "${dbInv.product.name}" (${dbInv.product.sku}) dropped below minimum level. Current stock: ${dbInv.quantity}`,
            type: 'Low Stock'
          }
        });
      }
    }

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/sales/:id/invoice/pdf (Generate and stream PDF Invoice)
router.get('/:id/invoice/pdf', authenticateToken, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        user: { select: { employee: { select: { name: true } } } },
        items: { include: { product: true } },
        invoice: true
      }
    });

    if (!sale || !sale.invoice) {
      return res.status(404).json({ error: 'Invoice not found for this sale' });
    }

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${sale.invoice.invoiceNumber}.pdf`);

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    // Stream PDF directly to HTTP response
    doc.pipe(res);

    // --- Header ---
    doc.fillColor('#1A202C').fontSize(20).text('AI Business Decision Support System', 50, 50, { bold: true });
    doc.fontSize(10).fillColor('#718096').text('123 Enterprise Way, Tech Hub', 50, 75);
    doc.text('Phone: +1 (555) 123-4567 | Support: support@bdss.com', 50, 90);

    doc.fillColor('#2B6CB0').fontSize(16).text('INVOICE', 450, 50, { align: 'right' });
    doc.fontSize(10).fillColor('#4A5568').text(`Invoice #: ${sale.invoice.invoiceNumber}`, 400, 75, { align: 'right' });
    doc.text(`Date: ${new Date(sale.createdAt).toLocaleDateString()}`, 400, 90, { align: 'right' });
    doc.text(`Due Date: ${new Date(sale.invoice.dueDate).toLocaleDateString()}`, 400, 105, { align: 'right' });

    // Line separator
    doc.moveTo(50, 125).lineTo(550, 125).strokeColor('#E2E8F0').lineWidth(1).stroke();

    // --- Bill To / Bill From ---
    doc.fontSize(12).fillColor('#1A202C').text('Billed To:', 50, 140, { underline: true });
    if (sale.customer) {
      doc.fontSize(10).fillColor('#4A5568').text(sale.customer.name, 50, 160);
      if (sale.customer.email) doc.text(sale.customer.email, 50, 175);
      if (sale.customer.phone) doc.text(sale.customer.phone, 50, 190);
      if (sale.customer.address) doc.text(sale.customer.address, 50, 205);
    } else {
      doc.fontSize(10).fillColor('#4A5568').text('Walk-in Customer / Direct Retail', 50, 160);
    }

    doc.fontSize(12).fillColor('#1A202C').text('Billed By:', 300, 140, { underline: true });
    doc.fontSize(10).fillColor('#4A5568').text('BDSS Retail System', 300, 160);
    doc.text(`Issuer: ${sale.user.employee ? sale.user.employee.name : 'System Agent'}`, 300, 175);

    // Line separator
    doc.moveTo(50, 235).lineTo(550, 235).strokeColor('#E2E8F0').stroke();

    // --- Table Headers ---
    let y = 250;
    doc.fillColor('#2D3748').fontSize(10);
    doc.text('Item SKU', 50, y, { bold: true });
    doc.text('Product Name', 150, y, { bold: true });
    doc.text('Qty', 350, y, { align: 'right', bold: true });
    doc.text('Unit Price', 420, y, { align: 'right', bold: true });
    doc.text('Amount', 490, y, { align: 'right', bold: true });

    // Table line
    doc.moveTo(50, y + 15).lineTo(550, y + 15).strokeColor('#4A5568').lineWidth(1).stroke();

    // --- Table Items ---
    y += 25;
    doc.fillColor('#4A5568');
    for (const item of sale.items) {
      doc.text(item.product.sku, 50, y);
      doc.text(item.product.name, 150, y);
      doc.text(item.quantity.toString(), 350, y, { align: 'right' });
      doc.text(`$${item.unitPrice.toFixed(2)}`, 420, y, { align: 'right' });
      doc.text(`$${(item.quantity * item.unitPrice).toFixed(2)}`, 490, y, { align: 'right' });
      y += 20;

      // Check if page overflow
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
    }

    doc.moveTo(50, y).lineTo(550, y).strokeColor('#E2E8F0').stroke();
    y += 15;

    // --- Subtotal & Totals ---
    const subtotal = sale.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    
    doc.text('Subtotal:', 350, y, { align: 'right' });
    doc.text(`$${subtotal.toFixed(2)}`, 490, y, { align: 'right' });
    y += 15;

    if (sale.discount > 0) {
      doc.text('Discount:', 350, y, { align: 'right' });
      doc.text(`-$${sale.discount.toFixed(2)}`, 490, y, { align: 'right' });
      y += 15;
    }

    if (sale.tax > 0) {
      doc.text('Tax:', 350, y, { align: 'right' });
      doc.text(`+$${sale.tax.toFixed(2)}`, 490, y, { align: 'right' });
      y += 15;
    }

    // Bold Total
    doc.fillColor('#1A202C');
    doc.text('Total Amount:', 350, y, { align: 'right', bold: true });
    doc.text(`$${sale.totalAmount.toFixed(2)}`, 490, y, { align: 'right', bold: true });
    y += 25;

    // Payment Status Badge
    doc.text('Payment Status:', 50, y - 20, { bold: true });
    doc.text(sale.paymentStatus, 150, y - 20);

    // Footer note
    doc.fontSize(9).fillColor('#A0AEC0').text('Thank you for your business! This is a computer-generated invoice.', 50, 750, { align: 'center' });

    doc.end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
