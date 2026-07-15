const express = require('express');
const { prisma, logAction } = require('../services/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// --- CATEGORIES ---

// GET /api/inventory/categories
router.get('/categories', authenticateToken, async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } }
    });
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

// POST /api/inventory/categories
router.post('/categories', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required' });

    const category = await prisma.category.create({
      data: { name, description }
    });

    await logAction(req.user.id, 'CREATE_CATEGORY', 'Category', category.id);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
});

// --- SUPPLIERS ---

// GET /api/inventory/suppliers
router.get('/suppliers', authenticateToken, async (req, res, next) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } }
    });
    res.json(suppliers);
  } catch (error) {
    next(error);
  }
});

// POST /api/inventory/suppliers
router.post('/suppliers', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const { name, contactPerson, email, phone, address } = req.body;
    if (!name) return res.status(400).json({ error: 'Supplier name is required' });

    const supplier = await prisma.supplier.create({
      data: { name, contactPerson, email, phone, address }
    });

    await logAction(req.user.id, 'CREATE_SUPPLIER', 'Supplier', supplier.id);
    res.status(201).json(supplier);
  } catch (error) {
    next(error);
  }
});

// --- PRODUCTS ---

// GET /api/inventory/products
router.get('/products', authenticateToken, async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { id: 'asc' },
      include: {
        category: true,
        supplier: true,
        inventory: true
      }
    });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// POST /api/inventory/products
router.post('/products', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const { name, sku, description, price, cost, categoryId, supplierId, quantity, minStockLevel, maxStockLevel, location } = req.body;

    if (!name || !sku || !price || !cost || !categoryId || !supplierId) {
      return res.status(400).json({ error: 'Missing required product parameters' });
    }

    // Check SKU unique
    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) return res.status(400).json({ error: 'Product SKU already exists' });

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        description,
        price: parseFloat(price),
        cost: parseFloat(cost),
        categoryId: parseInt(categoryId),
        supplierId: parseInt(supplierId),
        inventory: {
          create: {
            quantity: parseInt(quantity) || 0,
            minStockLevel: parseInt(minStockLevel) || 10,
            maxStockLevel: parseInt(maxStockLevel) || 100,
            location: location || ''
          }
        }
      },
      include: {
        inventory: true
      }
    });

    await logAction(req.user.id, 'CREATE_PRODUCT', 'Product', product.id);

    // If stock is below min, raise notification
    if (product.inventory.quantity <= product.inventory.minStockLevel) {
      await prisma.notification.create({
        data: {
          message: `Product "${product.name}" (${product.sku}) is at low stock. Current quantity: ${product.inventory.quantity}, Minimum level: ${product.inventory.minStockLevel}`,
          type: 'Low Stock'
        }
      });
    }

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
});

// PUT /api/inventory/products/:id
router.put('/products/:id', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { name, sku, description, price, cost, categoryId, supplierId, status } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        sku,
        description,
        price: price ? parseFloat(price) : undefined,
        cost: cost ? parseFloat(cost) : undefined,
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        supplierId: supplierId ? parseInt(supplierId) : undefined,
        status: status
      }
    });

    await logAction(req.user.id, 'UPDATE_PRODUCT', 'Product', id);
    res.json(product);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/inventory/products/:id
router.delete('/products/:id', authenticateToken, requireRole(['ADMIN']), async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    // Prisma cascades inventory deletion because of onDelete: Cascade
    await prisma.product.delete({ where: { id } });

    await logAction(req.user.id, 'DELETE_PRODUCT', 'Product', id);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// PUT /api/inventory/products/:id/stock (Adjust stock quantity)
router.put('/products/:id/stock', authenticateToken, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { quantityChange, setQuantity, location } = req.body;

    const currentInventory = await prisma.inventory.findUnique({
      where: { productId: id },
      include: { product: true }
    });

    if (!currentInventory) return res.status(404).json({ error: 'Inventory record not found' });

    let newQuantity = currentInventory.quantity;
    if (setQuantity !== undefined) {
      newQuantity = parseInt(setQuantity);
    } else if (quantityChange !== undefined) {
      newQuantity += parseInt(quantityChange);
    }

    if (newQuantity < 0) return res.status(400).json({ error: 'Stock quantity cannot be negative' });

    const updatedInventory = await prisma.inventory.update({
      where: { productId: id },
      data: {
        quantity: newQuantity,
        location: location !== undefined ? location : undefined
      }
    });

    await logAction(req.user.id, 'ADJUST_STOCK', 'Inventory', updatedInventory.id);

    // Check if stock dropped below minimum
    if (newQuantity <= currentInventory.minStockLevel) {
      // Find if alert already exists recently
      const existingAlert = await prisma.notification.findFirst({
        where: {
          type: 'Low Stock',
          message: { contains: currentInventory.product.name },
          isRead: false
        }
      });

      if (!existingAlert) {
        await prisma.notification.create({
          data: {
            message: `Product "${currentInventory.product.name}" (${currentInventory.product.sku}) has dropped to low stock. Quantity: ${newQuantity}, Minimum: ${currentInventory.minStockLevel}`,
            type: 'Low Stock'
          }
        });
      }
    }

    res.json(updatedInventory);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
