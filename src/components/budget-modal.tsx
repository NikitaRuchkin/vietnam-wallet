"use client";

import { useEffect, useState } from "react";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@glinui/ui";

import {
  emptyMoneyInputs,
  MoneyFields,
  moneyTripleToInputs,
} from "@/components/money-fields";
import type { CurrencyCode } from "@/lib/constants";
import { convertFrom, formatTypingAmount, parseAmountInput } from "@/lib/money";
import type { Budget, ExchangeRates, MoneyTriple } from "@/lib/types";

type BudgetModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rates: ExchangeRates;
  budget: Budget;
  onSaved: () => void;
};

export function BudgetModal({
  open,
  onOpenChange,
  rates,
  budget,
  onSaved,
}: BudgetModalProps) {
  const [values, setValues] = useState(emptyMoneyInputs);
  const [source, setSource] = useState<CurrencyCode>("RUB");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSource("RUB");
    setValues(
      budget ? moneyTripleToInputs(budget.amounts) : emptyMoneyInputs(),
    );
  }, [open, budget]);

  const handleChange = (currency: CurrencyCode, raw: string) => {
    setSource(currency);
    const formatted = formatTypingAmount(raw, currency);
    const amount = parseAmountInput(formatted);
    if (amount === null) {
      setValues({ ...emptyMoneyInputs(), [currency]: formatted });
      return;
    }
    setValues(moneyTripleToInputs(convertFrom(currency, amount, rates)));
  };

  const handleSave = async () => {
    const amount = parseAmountInput(values[source]);
    if (amount === null || amount <= 0) {
      setError("Укажите сумму бюджета больше нуля");
      return;
    }

    const amounts: MoneyTriple = convertFrom(source, amount, rates);
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amounts }),
      });
      if (!response.ok) {
        throw new Error("Не удалось сохранить бюджет");
      }
      onOpenChange(false);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        variant="frosted"
        size="md"
        className="glass-panel border-white/15 bg-[#10121a]/95 p-7 text-white sm:p-8"
      >
        <ModalHeader>
          <ModalTitle className="text-white">
            {budget ? "Редактировать бюджет" : "Задать общий бюджет"}
          </ModalTitle>
          <ModalDescription className="text-white/55">
            Один общий лимит поездки. Введите сумму в любой валюте — остальные
            пересчитаются.
          </ModalDescription>
        </ModalHeader>

        <div className="flex flex-col gap-5 px-1 py-1">
          <MoneyFields
            idPrefix="budget"
            values={values}
            onChange={handleChange}
          />
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>

        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              className="ghost-btn rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              Отмена
            </button>
          </ModalClose>
          <button
            type="button"
            className="neon-btn rounded-xl px-4 py-2.5 text-sm font-semibold"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Сохраняем…" : "Сохранить бюджет"}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
