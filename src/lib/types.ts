import type { CurrencyCode } from "@/lib/constants";

export type MoneyTriple = Record<CurrencyCode, number>;

export type ExchangeRates = {
  /** RUB per 1 USD */
  usdToRub: number;
  /** RUB per 1 VND */
  vndToRub: number;
  /** Source date from CBR */
  date: string;
  /** When we fetched */
  fetchedAt: string;
};

export type Expense = {
  id: string;
  title: string;
  amounts: MoneyTriple;
  createdAt: string;
};

export type Budget = {
  amounts: MoneyTriple;
  updatedAt: string;
} | null;

export type PeriodFilter =
  "current_month" | "previous_month" | "current_week" | "previous_week";
