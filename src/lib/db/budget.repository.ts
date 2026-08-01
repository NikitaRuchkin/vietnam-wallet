import { prisma } from "@/lib/db/prisma";
import type { Budget, MoneyTriple } from "@/lib/types";

type BudgetRecord = {
  amounts: MoneyTriple;
  updatedAt: string;
};

export const budgetRepository = {
  async get(userId: string): Promise<Budget> {
    const row = await prisma.budget.findUnique({ where: { userId } });
    if (!row) return null;
    return {
      amounts: {
        USD: row.amountUsd,
        RUB: row.amountRub,
        VND: row.amountVnd,
      },
      updatedAt: row.updatedAt.toISOString(),
    };
  },

  async upsert(userId: string, amounts: MoneyTriple): Promise<BudgetRecord> {
    const row = await prisma.budget.upsert({
      where: { userId },
      create: {
        userId,
        amountUsd: amounts.USD,
        amountRub: amounts.RUB,
        amountVnd: amounts.VND,
      },
      update: {
        amountUsd: amounts.USD,
        amountRub: amounts.RUB,
        amountVnd: amounts.VND,
      },
    });

    return {
      amounts: {
        USD: row.amountUsd,
        RUB: row.amountRub,
        VND: row.amountVnd,
      },
      updatedAt: row.updatedAt.toISOString(),
    };
  },
};
