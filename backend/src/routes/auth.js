const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma, logAction } = require('../services/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'bdss-dev-jwt-token-secret-key-12345';

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { email, password, name, role, position, salary } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role || 'STAFF';

    // Create User & Employee in transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash: hashedPassword,
          role: userRole,
        },
      });

      const employee = await tx.employee.create({
        data: {
          userId: user.id,
          name,
          email,
          position: position || 'Staff Member',
          salary: parseFloat(salary) || 30000,
          status: 'Active',
        },
      });

      return { user, employee };
    });

    await logAction(result.user.id, 'REGISTER_USER', 'User', result.user.id);

    // Sign JWT
    const token = jwt.sign(
      { id: result.user.id, email: result.user.email, role: result.user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        name: result.employee.name,
        avatar: result.employee.avatar
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { employee: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    await logAction(user.id, 'LOGIN', 'User', user.id);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.employee ? user.employee.name : 'System User',
        avatar: user.employee ? user.employee.avatar : null
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        employee: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
});

// PUT /api/auth/profile (Update cashier name/email/avatar)
router.put('/profile', authenticateToken, async (req, res, next) => {
  try {
    const { name, email, phone, avatar } = req.body;
    const userId = req.user.id;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Check email uniqueness if changed
    if (email !== req.user.email) {
      const emailConflict = await prisma.user.findUnique({ where: { email } });
      if (emailConflict) {
        return res.status(400).json({ error: 'Email already in use by another account' });
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { email }
      });

      const updatedEmployee = await tx.employee.update({
        where: { userId },
        data: { name, email, phone, avatar }
      });

      return { updatedUser, updatedEmployee };
    });

    await logAction(userId, 'UPDATE_PROFILE', 'User', userId);

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: result.updatedUser.id,
        email: result.updatedUser.email,
        role: result.updatedUser.role,
        name: result.updatedEmployee.name,
        avatar: result.updatedEmployee.avatar
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
