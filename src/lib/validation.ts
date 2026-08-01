import { z } from "zod";

export const moneyTripleSchema = z.object({
  USD: z.number().finite().nonnegative(),
  RUB: z.number().finite().nonnegative(),
  VND: z.number().finite().nonnegative(),
});

export const createExpenseSchema = z.object({
  title: z.string().trim().min(1).max(120),
  amounts: moneyTripleSchema,
  createdAt: z.string().datetime().optional(),
});

export const upsertBudgetSchema = z.object({
  amounts: moneyTripleSchema,
});

export const registerSchema = z.object({
  login: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Только латиница, цифры и _"),
  password: z.string().min(4).max(72),
  name: z.string().trim().min(2).max(60),
});

export const loginSchema = z.object({
  login: z.string().trim().min(1).max(32),
  password: z.string().min(1).max(72),
});
