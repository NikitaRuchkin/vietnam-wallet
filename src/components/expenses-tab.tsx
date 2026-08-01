"use client";

import { useMemo, useState } from "react";

import { BudgetModal } from "@/components/budget-modal";
import { ExpenseModal } from "@/components/expense-modal";
import { getPeriodRange, isInRange } from "@/lib/date-ranges";
import {
  budgetRemaining,
  budgetSpentPercent,
  formatMoney,
  sumMoney,
} from "@/lib/money";
import type { Budget, ExchangeRates, Expense, PeriodFilter } from "@/lib/types";

const FILTERS: { value: PeriodFilter; label: string }[] = [
  { value: "current_month", label: "Текущий месяц" },
  { value: "previous_month", label: "Прошлый месяц" },
  { value: "current_week", label: "Текущая неделя" },
  { value: "previous_week", label: "Прошлая неделя" },
];

type ExpensesTabProps = {
  rates: ExchangeRates;
  expenses: Expense[];
  budget: Budget;
  onChanged: () => void;
};

export function ExpensesTab({
  rates,
  expenses,
  budget,
  onChanged,
}: ExpensesTabProps) {
  const [filter, setFilter] = useState<PeriodFilter>("current_month");
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const period = useMemo(() => getPeriodRange(filter), [filter]);
  const currentMonth = useMemo(() => getPeriodRange("current_month"), []);

  const filtered = useMemo(
    () =>
      expenses.filter((item) =>
        isInRange(item.createdAt, period.start, period.end),
      ),
    [expenses, period],
  );

  const monthExpenses = useMemo(
    () =>
      expenses.filter((item) =>
        isInRange(item.createdAt, currentMonth.start, currentMonth.end),
      ),
    [expenses, currentMonth],
  );

  const filteredTotal = useMemo(
    () => sumMoney(filtered.map((item) => item.amounts)),
    [filtered],
  );
  const monthTotal = useMemo(
    () => sumMoney(monthExpenses.map((item) => item.amounts)),
    [monthExpenses],
  );

  const spentPercent = budgetSpentPercent(monthTotal, budget?.amounts ?? null);
  const remaining = budget ? budgetRemaining(monthTotal, budget.amounts) : null;

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("delete failed");
      onChanged();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="glass-panel rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="px-0.5">
            <h2 className="text-xl font-semibold text-white">Общий бюджет</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/50">
              Лимит поездки и доля потраченного за текущий календарный месяц.
            </p>
          </div>
          <button
            type="button"
            className="neon-btn rounded-xl px-5 py-3 text-sm font-semibold"
            onClick={() => setBudgetOpen(true)}
          >
            {budget ? "Редактировать бюджет" : "Добавить бюджет"}
          </button>
        </div>

        {budget ? (
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-0.5 text-sm text-white/85">
                <span>{formatMoney(budget.amounts.RUB, "RUB")}</span>
                <span className="text-white/25" aria-hidden>
                  |
                </span>
                <span>{formatMoney(budget.amounts.USD, "USD")}</span>
                <span className="text-white/25" aria-hidden>
                  |
                </span>
                <span>{formatMoney(budget.amounts.VND, "VND")}</span>
              </div>

              <div className="flex flex-col gap-2.5 px-0.5 text-sm text-white/85">
                <p>
                  Трат за месяц:{" "}
                  <strong className="text-white">{monthExpenses.length}</strong>
                </p>
                <p>{formatMoney(monthTotal.USD, "USD")}</p>
                <p>{formatMoney(monthTotal.RUB, "RUB")}</p>
                <p>{formatMoney(monthTotal.VND, "VND")}</p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="text-white/60">
                    Потрачено за текущий месяц
                  </span>
                  <span className="rounded-full bg-fuchsia-500/20 px-3.5 py-1.5 text-fuchsia-200">
                    {spentPercent === null
                      ? "—"
                      : `${spentPercent.toFixed(1)}%`}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-violet-500"
                    style={{ width: `${spentPercent ?? 0}%` }}
                  />
                </div>
                {remaining ? (
                  <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <p className="text-xs tracking-normal text-white/45 uppercase">
                      Осталось от бюджета
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/90">
                      <span>{formatMoney(remaining.RUB, "RUB")}</span>
                      <span className="text-white/25" aria-hidden>
                        |
                      </span>
                      <span>{formatMoney(remaining.USD, "USD")}</span>
                      <span className="text-white/25" aria-hidden>
                        |
                      </span>
                      <span>{formatMoney(remaining.VND, "VND")}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="relative mx-auto flex h-36 w-36 shrink-0 items-center justify-center sm:mx-0">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(#e879f9 ${spentPercent ?? 0}%, rgba(255,255,255,0.08) 0)`,
                  boxShadow: "0 0 28px rgba(217,70,239,0.35)",
                }}
              />
              <div className="absolute inset-3 rounded-full bg-[#0b0c12]" />
              <span className="relative text-xl font-semibold text-white">
                {(spentPercent ?? 0).toFixed(0)}%
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-5 px-0.5 text-sm leading-relaxed text-white/50">
            Бюджет ещё не задан. Добавьте сумму — появится прогресс трат.
          </p>
        )}
      </section>

      <section className="glass-panel rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="px-0.5 text-xl font-semibold text-white">Траты</h2>
          <button
            type="button"
            className="ghost-btn rounded-xl px-5 py-3 text-sm font-semibold"
            onClick={() => setExpenseOpen(true)}
          >
            Добавить трату
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={
                filter === item.value
                  ? "neon-btn rounded-full px-4 py-2.5 text-xs font-semibold"
                  : "ghost-btn rounded-full px-4 py-2.5 text-xs font-semibold"
              }
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <StatBlock title="Сумма за текущий месяц" total={monthTotal} />
          <StatBlock title={`Сумма: ${period.label}`} total={filteredTotal} />
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/5 text-white/55">
              <tr>
                <th className="px-5 py-4 font-medium">Название</th>
                <th className="px-5 py-4 text-right font-medium">USD</th>
                <th className="px-5 py-4 text-right font-medium">RUB</th>
                <th className="px-5 py-4 text-right font-medium">VND</th>
                <th className="px-5 py-4 text-right font-medium">Дата</th>
                <th className="px-5 py-4" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-white/45"
                  >
                    Нет трат за выбранный период
                  </td>
                </tr>
              ) : (
                filtered.map((expense) => (
                  <tr
                    key={expense.id}
                    className="border-t border-white/10 text-white/90"
                  >
                    <td className="px-5 py-4 font-medium">{expense.title}</td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {formatMoney(expense.amounts.USD, "USD")}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {formatMoney(expense.amounts.RUB, "RUB")}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {formatMoney(expense.amounts.VND, "VND")}
                    </td>
                    <td className="px-5 py-4 text-right text-white/55">
                      {new Date(expense.createdAt).toLocaleDateString("ru-RU")}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        className="text-fuchsia-300/90 hover:text-fuchsia-200"
                        disabled={deletingId === expense.id}
                        onClick={() => handleDelete(expense.id)}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <BudgetModal
        open={budgetOpen}
        onOpenChange={setBudgetOpen}
        rates={rates}
        budget={budget}
        onSaved={onChanged}
      />
      <ExpenseModal
        open={expenseOpen}
        onOpenChange={setExpenseOpen}
        rates={rates}
        onSaved={onChanged}
      />
    </div>
  );
}

function StatBlock({
  title,
  total,
}: {
  title: string;
  total: { USD: number; RUB: number; VND: number };
}) {
  return (
    <div className="glass-row rounded-2xl p-5">
      <p className="mb-3 text-xs tracking-normal text-white/45 uppercase">
        {title}
      </p>
      <div className="flex flex-col gap-1.5 text-sm text-white/90">
        <span>{formatMoney(total.USD, "USD")}</span>
        <span>{formatMoney(total.RUB, "RUB")}</span>
        <span>{formatMoney(total.VND, "VND")}</span>
      </div>
    </div>
  );
}
