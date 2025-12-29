import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client instance
 * Singleton pattern to ensure only one instance is created
 */
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;

