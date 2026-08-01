"use client";

import { useEffect, useRef, useState } from "react";

import { ExpenseModal } from "@/components/expense-modal";
import {
  emptyMoneyInputs,
  MoneyFields,
  moneyTripleToInputs,
} from "@/components/money-fields";
import { useDebouncedCallback } from "@/hooks/use-debounce";
import { CONVERTER_CURRENCY_ORDER, type CurrencyCode } from "@/lib/constants";
import {
  convertFrom,
  formatRate,
  formatTypingAmount,
  parseAmountInput,
} from "@/lib/money";
import type { ExchangeRates, MoneyTriple } from "@/lib/types";

type ConverterTabProps = {
  rates: ExchangeRates;
  onExpenseSaved: () => void;
};

export function ConverterTab({ rates, onExpenseSaved }: ConverterTabProps) {
  const [values, setValues] = useState(emptyMoneyInputs);
  const [source, setSource] = useState<CurrencyCode>("VND");
  const [converted, setConverted] = useState<MoneyTriple | null>(null);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const sourceRef = useRef(source);
  const valuesRef = useRef(values);

  useEffect(() => {
    sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  const applyConversion = useDebouncedCallback(() => {
    const currency = sourceRef.current;
    const raw = valuesRef.current[currency];
    const amount = parseAmountInput(raw);
    if (amount === null) {
      setConverted(null);
      setValues((prev) => ({
        ...emptyMoneyInputs(),
        [currency]: prev[currency],
      }));
      return;
    }
    const next = convertFrom(currency, amount, rates);
    setConverted(next);
    setValues(moneyTripleToInputs(next));
  }, 500);

  const handleChange = (currency: CurrencyCode, raw: string) => {
    setSource(currency);
    setValues((prev) => ({
      ...prev,
      [currency]: formatTypingAmount(raw, currency),
    }));
    applyConversion();
  };

  return (
    <>
      <section className="glass-panel rounded-[28px] p-6 sm:p-8">
        <MoneyFields
          idPrefix="convert"
          order={CONVERTER_CURRENCY_ORDER}
          values={values}
          onChange={handleChange}
        />

        <p className="mt-6 px-1 text-sm leading-relaxed text-white/45">
          Курс ЦБ РФ на {rates.date.slice(0, 10)} · 1 USD ={" "}
          {formatRate(rates.usdToRub, "RUB")} · 1 VND ={" "}
          {formatRate(rates.vndToRub, "RUB")}
        </p>

        <div className="mt-6 flex flex-wrap gap-3 px-1">
          <button
            type="button"
            className="neon-btn rounded-xl px-6 py-3.5 text-sm font-semibold"
            disabled={!converted || converted.USD <= 0}
            onClick={() => setExpenseOpen(true)}
          >
            В траты
          </button>
          <button
            type="button"
            className="ghost-btn rounded-xl px-6 py-3.5 text-sm font-semibold"
            onClick={() => {
              setValues(emptyMoneyInputs());
              setConverted(null);
            }}
          >
            Очистить
          </button>
        </div>
      </section>

      <ExpenseModal
        open={expenseOpen}
        onOpenChange={setExpenseOpen}
        rates={rates}
        initialAmounts={converted ?? undefined}
        onSaved={onExpenseSaved}
      />
    </>
  );
}
