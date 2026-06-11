const { PrismaClient } = require('@prisma/client');

// Use a singleton pattern to prevent multiple instances during dev hot-reloads
const globalForPrisma = global;

const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

module.exports = prisma;
