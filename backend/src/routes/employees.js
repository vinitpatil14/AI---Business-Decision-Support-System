const express = require('express');
const bcrypt = require('bcryptjs');
const { prisma, logAction } = require('../services/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/employees
router.get('/', authenticateToken, requireRole(['ADMIN', 'MANAGER']), async (req, res, next) => {
  try {
    const employees = await prisma.employee.findMany({
      orderBy: { name: 'asc' },
      include: {
        user: {
          select: { role: true, email: true }
        }
      }
    });
    res.json(employees);
  } catch (error) {
    next(error);
  }
});

// POST /api/employees (Onboard Employee & Create User Credentials)
router.post('/', authenticateToken, requireRole(['ADMIN']), async (req, res, next) => {
  try {
    const { name, email, password, role, position, salary, phone, status } = req.body;

    if (!name || !email || !position || !salary) {
      return res.status(400).json({ error: 'Name, email, position, and salary are required' });
    }

    // Check if email already exists in User or Employee tables
    const existingUser = await prisma.user.findUnique({ where: { email } });
    const existingEmployee = await prisma.employee.findUnique({ where: { email } });

    if (existingUser || existingEmployee) {
      return res.status(400).json({ error: 'Email already registered in system' });
    }

    const result = await prisma.$transaction(async (tx) => {
      let userId = null;
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await tx.user.create({
          data: {
            email,
            password: hashedPassword,
            role: role || 'STAFF'
          }
        });
        userId = newUser.id;
      }

      const employee = await tx.employee.create({
        data: {
          name,
          email,
          phone,
          position,
          salary: parseFloat(salary),
          status: status || 'Active',
          userId: userId
        }
      });

      return employee;
    });

    await logAction(req.user.id, 'CREATE_EMPLOYEE', 'Employee', result.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/employees/:id
router.put('/:id', authenticateToken, requireRole(['ADMIN']), async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { name, email, phone, position, salary, status } = req.body;

    const employee = await prisma.employee.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        position,
        salary: salary ? parseFloat(salary) : undefined,
        status
      }
    });

    await logAction(req.user.id, 'UPDATE_EMPLOYEE', 'Employee', id);
    res.json(employee);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/employees/:id
router.delete('/:id', authenticateToken, requireRole(['ADMIN']), async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.employee.delete({ where: { id } });

    await logAction(req.user.id, 'DELETE_EMPLOYEE', 'Employee', id);
    res.json({ message: 'Employee profile deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
