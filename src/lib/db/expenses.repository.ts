import { prisma } from "@/lib/db/prisma";
import type { Expense, MoneyTriple } from "@/lib/types";

export type CreateExpenseInput = {
  title: string;
  amounts: MoneyTriple;
  createdAt?: string;
};

function toExpense(row: {
  id: string;
  title: string;
  amountUsd: number;
  amountRub: number;
  amountVnd: number;
  createdAt: Date;
}): Expense {
  return {
    id: row.id,
    title: row.title,
    amounts: {
      USD: row.amountUsd,
      RUB: row.amountRub,
      VND: row.amountVnd,
    },
    createdAt: row.createdAt.toISOString(),
  };
}

export const expensesRepository = {
  async findAll(userId: string): Promise<Expense[]> {
    const rows = await prisma.expense.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toExpense);
  },

  async create(userId: string, input: CreateExpenseInput): Promise<Expense> {
    const row = await prisma.expense.create({
      data: {
        userId,
        title: input.title.trim(),
        amountUsd: input.amounts.USD,
        amountRub: input.amounts.RUB,
        amountVnd: input.amounts.VND,
        ...(input.createdAt ? { createdAt: new Date(input.createdAt) } : {}),
      },
    });
    return toExpense(row);
  },

  async deleteById(userId: string, id: string): Promise<boolean> {
    const result = await prisma.expense.deleteMany({
      where: { id, userId },
    });
    return result.count > 0;
  },
};
