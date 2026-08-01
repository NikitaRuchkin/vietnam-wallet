import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { AuthError, requireUser } from "@/lib/auth/session";
import { expensesRepository } from "@/lib/db/expenses.repository";
import { createExpenseSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();
    const expenses = await expensesRepository.findAll(user.id);
    return NextResponse.json(expenses);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const json: unknown = await request.json();
    const parsed = createExpenseSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const expense = await expensesRepository.create(user.id, parsed.data);
    revalidatePath("/");
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : "Failed to create expense";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
