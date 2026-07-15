const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Add audit log helper
const logAction = async (userId, action, tableName, recordId) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        tableName,
        recordId,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};

module.exports = {
  prisma,
  logAction,
};
