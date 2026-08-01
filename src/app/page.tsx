import { redirect } from "next/navigation";

import { WalletApp } from "@/components/wallet-app";
import { getCurrentUser } from "@/lib/auth/session";
import { budgetRepository } from "@/lib/db/budget.repository";
import { expensesRepository } from "@/lib/db/expenses.repository";
import { fetchCbrRates } from "@/lib/rates/cbr";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  const [rates, expenses, budget] = await Promise.all([
    fetchCbrRates(),
    expensesRepository.findAll(user.id),
    budgetRepository.get(user.id),
  ]);

  return (
    <WalletApp
      user={user}
      initialRates={rates}
      initialExpenses={expenses}
      initialBudget={budget}
    />
  );
}
