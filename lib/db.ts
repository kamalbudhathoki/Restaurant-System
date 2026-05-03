// db.ts - creates a single Prisma client instance
// We reuse the same instance to avoid too many database connections

import { PrismaClient } from "@prisma/client";

// In development, Next.js hot-reloads the server which would create
// a new PrismaClient every time. We store it on `global` to prevent that.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error"], // only log errors, not every query
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
