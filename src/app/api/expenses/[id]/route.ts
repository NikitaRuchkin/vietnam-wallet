import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { AuthError, requireUser } from "@/lib/auth/session";
import { expensesRepository } from "@/lib/db/expenses.repository";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const deleted = await expensesRepository.deleteById(user.id, id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw error;
  }
}
