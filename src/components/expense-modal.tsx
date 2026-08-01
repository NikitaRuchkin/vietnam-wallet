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
import type { ExchangeRates, MoneyTriple } from "@/lib/types";

type ExpenseModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rates: ExchangeRates;
  initialAmounts?: MoneyTriple;
  onSaved: () => void;
};

export function ExpenseModal({
  open,
  onOpenChange,
  rates,
  initialAmounts,
  onSaved,
}: ExpenseModalProps) {
  const [title, setTitle] = useState("");
  const [values, setValues] = useState(emptyMoneyInputs);
  const [source, setSource] = useState<CurrencyCode>("RUB");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setError(null);
    setSource("RUB");
    setValues(
      initialAmounts ? moneyTripleToInputs(initialAmounts) : emptyMoneyInputs(),
    );
  }, [open, initialAmounts]);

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
    if (!title.trim()) {
      setError("Укажите название траты");
      return;
    }
    if (amount === null || amount <= 0) {
      setError("Укажите сумму больше нуля");
      return;
    }

    const amounts = convertFrom(source, amount, rates);
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), amounts }),
      });
      if (!response.ok) {
        throw new Error("Не удалось сохранить трату");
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
          <ModalTitle className="text-white">Новая трата</ModalTitle>
          <ModalDescription className="text-white/55">
            Сумма сохранится сразу в трёх валютах по текущему курсу ЦБ.
          </ModalDescription>
        </ModalHeader>

        <div className="flex flex-col gap-5 px-1 py-1">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-white/55">Название</span>
            <input
              value={title}
              placeholder="Например, обед в Da Nang"
              className="glass-row rounded-xl px-4 py-3 text-white outline-none placeholder:text-white/30"
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <MoneyFields
            idPrefix="expense"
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
            {saving ? "Сохраняем…" : "Сохранить трату"}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
