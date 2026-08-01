"use client";

import {
  CURRENCY_HINTS,
  FORM_CURRENCY_ORDER,
  type CurrencyCode,
} from "@/lib/constants";
import { formatAmountField } from "@/lib/money";
import type { MoneyTriple } from "@/lib/types";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  RUB: { symbol: "₽" },
  VND: { symbol: "₫" },
};

type MoneyFieldsProps = {
  values: Record<CurrencyCode, string>;
  onChange: (currency: CurrencyCode, value: string) => void;
  disabled?: boolean;
  idPrefix?: string;
  /** Field order; defaults to RUB → USD → VND */
  order?: readonly CurrencyCode[];
};

export function MoneyFields({
  values,
  onChange,
  disabled,
  idPrefix = "money",
  order = FORM_CURRENCY_ORDER,
}: MoneyFieldsProps) {
  return (
    <div className="flex flex-col gap-4">
      {order.map((currency) => {
        const meta = CURRENCY_META[currency];
        return (
          <label
            key={currency}
            htmlFor={`${idPrefix}-${currency}`}
            className="glass-row grid min-h-[88px] cursor-text grid-cols-[1fr_auto] items-center gap-4 rounded-2xl px-5 py-4 sm:gap-5 sm:px-6 sm:py-5"
          >
            <div className="min-w-0">
              <p className="mb-1.5 text-xs leading-none text-white/45">
                {CURRENCY_HINTS[currency]}
              </p>
              <input
                id={`${idPrefix}-${currency}`}
                inputMode="decimal"
                placeholder="0"
                disabled={disabled}
                value={values[currency]}
                className="w-full bg-transparent text-2xl leading-none font-semibold tracking-tight text-white tabular-nums outline-none placeholder:text-white/25 sm:text-[1.75rem]"
                onChange={(event) => onChange(currency, event.target.value)}
              />
            </div>
            <div className="flex h-11 shrink-0 items-center gap-2 self-center rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-3.5">
              <span className="text-sm leading-none font-semibold tracking-tight text-white">
                {currency}
              </span>
              <span className="text-sm leading-none text-fuchsia-200/70">
                {meta.symbol}
              </span>
            </div>
          </label>
        );
      })}
    </div>
  );
}

export function moneyTripleToInputs(
  amounts: MoneyTriple,
): Record<CurrencyCode, string> {
  return {
    RUB: formatAmountField(amounts.RUB, "RUB"),
    USD: formatAmountField(amounts.USD, "USD"),
    VND: formatAmountField(amounts.VND, "VND"),
  };
}

export function emptyMoneyInputs(): Record<CurrencyCode, string> {
  return { RUB: "", USD: "", VND: "" };
}
