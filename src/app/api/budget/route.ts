import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { AuthError, requireUser } from "@/lib/auth/session";
import { budgetRepository } from "@/lib/db/budget.repository";
import { upsertBudgetSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireUser();
    const budget = await budgetRepository.get(user.id);
    return NextResponse.json(budget);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw error;
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const json: unknown = await request.json();
    const parsed = upsertBudgetSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const budget = await budgetRepository.upsert(user.id, parsed.data.amounts);
    revalidatePath("/");
    return NextResponse.json(budget);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : "Failed to save budget";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
