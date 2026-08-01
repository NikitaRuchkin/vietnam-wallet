"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AuroraBackground,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@glinui/ui";

import { ConverterTab } from "@/components/converter-tab";
import { ExpensesTab } from "@/components/expenses-tab";
import { OverviewTab } from "@/widgets/overview";
import { UserMenu } from "@/components/user-menu";
import type { AuthUser } from "@/lib/auth/constants";
import type { Budget, ExchangeRates, Expense } from "@/lib/types";

type WalletAppProps = {
  user: AuthUser;
  initialRates: ExchangeRates;
  initialExpenses: Expense[];
  initialBudget: Budget;
};

const AURORA_COLORS = ["#d946ef", "#a21caf", "#7c3aed"];

export function WalletApp({
  user,
  initialRates,
  initialExpenses,
  initialBudget,
}: WalletAppProps) {
  const [rates] = useState(initialRates);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [budget, setBudget] = useState(initialBudget);

  const refresh = useCallback(async () => {
    const [expensesRes, budgetRes] = await Promise.all([
      fetch("/api/expenses", { cache: "no-store" }),
      fetch("/api/budget", { cache: "no-store" }),
    ]);
    if (expensesRes.ok) {
      setExpenses((await expensesRes.json()) as Expense[]);
    }
    if (budgetRes.ok) {
      setBudget((await budgetRes.json()) as Budget);
    }
  }, []);

  useEffect(() => {
    setExpenses(initialExpenses);
    setBudget(initialBudget);
  }, [initialExpenses, initialBudget]);

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-[#07080c]">
      <AuroraBackground
        colors={AURORA_COLORS}
        intensity={0.18}
        blur={110}
        blobCount={3}
        duration={18}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-10 sm:gap-10 sm:px-8 sm:py-14">
        <header className="flex items-start justify-between gap-4 px-1">
          <div className="flex flex-col gap-4 sm:gap-5">
            <p className="text-xs font-semibold tracking-[0.12em] text-fuchsia-300/90 uppercase">
              Vietnam Wallet
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tighter text-white sm:text-5xl">
              Конвертер валют
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">
              USD · RUB · VND по курсу ЦБ, бюджет поездки и траты с фильтрами по
              неделям и месяцам.
            </p>
            <p className="text-sm font-medium text-fuchsia-300/90 sm:text-base">
              И запомни: квадратное катать, круглое носить
            </p>
          </div>
          <UserMenu user={user} />
        </header>

        <Tabs defaultValue="convert" className="flex w-full flex-col gap-6">
          <TabsList
            variant="ghost"
            className="glass-panel flex h-auto w-full flex-wrap gap-3 rounded-2xl border-white/10 p-3 sm:gap-4 sm:p-3.5"
          >
            <TabsTrigger
              value="convert"
              className="pill-tab min-h-12 flex-1 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Конвертер
            </TabsTrigger>
            <TabsTrigger
              value="expenses"
              className="pill-tab min-h-12 flex-1 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Траты
            </TabsTrigger>
            <TabsTrigger
              value="overview"
              className="pill-tab min-h-12 flex-1 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Обзор
            </TabsTrigger>
          </TabsList>

          <TabsContent
            variant="ghost"
            className="mt-0 border-0 bg-transparent p-0"
            value="convert"
          >
            <ConverterTab rates={rates} onExpenseSaved={refresh} />
          </TabsContent>
          <TabsContent
            variant="ghost"
            className="mt-0 border-0 bg-transparent p-0"
            value="expenses"
          >
            <ExpensesTab
              rates={rates}
              expenses={expenses}
              budget={budget}
              onChanged={refresh}
            />
          </TabsContent>
          <TabsContent
            variant="ghost"
            className="mt-0 border-0 bg-transparent p-0"
            value="overview"
          >
            <OverviewTab rates={rates} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
