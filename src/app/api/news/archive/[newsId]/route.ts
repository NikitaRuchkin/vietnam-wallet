import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { AuthError, requireUser } from "@/lib/auth/session";
import { newsArchiveRepository } from "@/features/news-archive";

type RouteContext = {
  params: Promise<{ newsId: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await requireUser();
    const { newsId } = await context.params;
    if (!newsId) {
      return NextResponse.json({ error: "Missing newsId" }, { status: 400 });
    }

    const removed = await newsArchiveRepository.remove(user.id, newsId);
    if (!removed) {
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
