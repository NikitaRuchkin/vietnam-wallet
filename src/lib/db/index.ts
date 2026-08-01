/**
 * Database access layer.
 *
 * - `prisma.ts` — PrismaClient singleton
 * - `*.repository.ts` — app-facing queries (swap implementation, keep API)
 * - schema: `prisma/schema.prisma`
 * - migrations: `prisma/migrations`
 *
 * Local: `npm run db:up` → `npm run db:migrate` → `npm run dev`
 * Prod Docker: `docker compose up --build` (migrate on container start)
 */
export { prisma } from "@/lib/db/prisma";
export { expensesRepository } from "@/lib/db/expenses.repository";
export { budgetRepository } from "@/lib/db/budget.repository";
