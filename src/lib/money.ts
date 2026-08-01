import type { CurrencyCode } from "@/lib/constants";
import type { ExchangeRates, MoneyTriple } from "@/lib/types";

export function emptyMoney(): MoneyTriple {
  return { USD: 0, RUB: 0, VND: 0 };
}

export function convertFrom(
  currency: CurrencyCode,
  amount: number,
  rates: ExchangeRates,
): MoneyTriple {
  if (!Number.isFinite(amount) || amount < 0) {
    return emptyMoney();
  }

  let rub: number;
  switch (currency) {
    case "USD":
      rub = amount * rates.usdToRub;
      break;
    case "VND":
      rub = amount * rates.vndToRub;
      break;
    case "RUB":
      rub = amount;
      break;
  }

  return {
    RUB: rub,
    USD: rates.usdToRub > 0 ? rub / rates.usdToRub : 0,
    VND: rates.vndToRub > 0 ? rub / rates.vndToRub : 0,
  };
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const fractionDigits = currency === "VND" ? 0 : 2;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: currency === "VND" ? 0 : 2,
  }).format(amount);
}

/** Rate display with enough decimals for tiny VND→RUB values. */
export function formatRate(amount: number, currency: CurrencyCode): string {
  const digits = amount > 0 && amount < 0.01 ? 6 : amount < 1 ? 4 : 2;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: digits,
    minimumFractionDigits: Math.min(2, digits),
  }).format(amount);
}

export function sumMoney(items: MoneyTriple[]): MoneyTriple {
  return items.reduce(
    (acc, item) => ({
      USD: acc.USD + item.USD,
      RUB: acc.RUB + item.RUB,
      VND: acc.VND + item.VND,
    }),
    emptyMoney(),
  );
}

export function budgetSpentPercent(
  spent: MoneyTriple,
  budget: MoneyTriple | null,
): number | null {
  if (!budget || budget.USD <= 0) return null;
  return Math.min(100, (spent.USD / budget.USD) * 100);
}

export function budgetRemaining(
  spent: MoneyTriple,
  budget: MoneyTriple,
): MoneyTriple {
  return {
    USD: Math.max(0, budget.USD - spent.USD),
    RUB: Math.max(0, budget.RUB - spent.RUB),
    VND: Math.max(0, budget.VND - spent.VND),
  };
}

/** Strip thousand separators and normalize decimal comma/dot. */
export function parseAmountInput(value: string): number | null {
  const normalized = value.replace(/[\s\u00A0\u202F]/g, "").replace(",", ".");
  if (normalized === "" || normalized === ".") return null;
  const n = Number(normalized);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

/** Format a numeric amount for money inputs (spaces as thousand separators). */
export function formatAmountField(
  amount: number,
  currency: CurrencyCode,
): string {
  if (!Number.isFinite(amount) || amount === 0) return "";
  if (currency === "VND") {
    return new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
  }
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Math.round(amount * 100) / 100);
}

/**
 * Keep typing friendly while inserting thousand separators.
 * Uses space for groups and comma for decimals (ru-RU).
 */
export function formatTypingAmount(
  raw: string,
  currency: CurrencyCode,
): string {
  const cleaned = raw
    .replace(/[^\d.,]/g, "")
    .replace(/\./g, ",")
    .replace(/,/g, (match, offset, full) =>
      full.indexOf(",") === offset ? match : "",
    );

  if (cleaned === "" || cleaned === ",") return cleaned === "," ? "0," : "";

  const [intRaw = "", fracRaw] = cleaned.split(",");
  const intDigits = intRaw.replace(/\D/g, "").replace(/^0+(?=\d)/, "") || "0";
  const formattedInt = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  if (currency === "VND") {
    return formattedInt;
  }

  if (fracRaw !== undefined) {
    const frac = fracRaw.replace(/\D/g, "").slice(0, 2);
    return frac.length > 0 ? `${formattedInt},${frac}` : `${formattedInt},`;
  }

  return formattedInt;
}
