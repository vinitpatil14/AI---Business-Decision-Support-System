const express = require('express');
const { prisma, logAction } = require('../services/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/settings
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const settings = await prisma.settings.findMany();
    
    // Transform list to key-value map for easier client handling
    const settingsMap = settings.reduce((map, item) => {
      map[item.key] = item.value;
      return map;
    }, {});

    res.json(settingsMap);
  } catch (error) {
    next(error);
  }
});

// POST /api/settings (Upsert settings key-value pair)
router.post('/', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const { key, value } = req.body;

    if (!key) return res.status(400).json({ error: 'Key is required' });

    // Check if key already exists
    const existing = await prisma.settings.findFirst({ where: { key } });

    let setting;
    if (existing) {
      setting = await prisma.settings.update({
        where: { id: existing.id },
        data: { value: String(value) }
      });
    } else {
      setting = await prisma.settings.create({
        data: { key, value: String(value) }
      });
    }

    await logAction(req.user.id, 'UPDATE_SETTINGS', 'Settings', setting.id);
    res.json(setting);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
