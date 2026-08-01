import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { AuthError, requireUser } from "@/lib/auth/session";
import {
  archiveNewsSchema,
  newsArchiveRepository,
} from "@/features/news-archive";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await newsArchiveRepository.findAll(user.id);
    return NextResponse.json({ items });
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
    const parsed = archiveNewsSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const item = await newsArchiveRepository.archive(user.id, {
      newsId: parsed.data.id,
      title: parsed.data.title,
      summary: parsed.data.summary,
      url: parsed.data.url,
      source: parsed.data.source,
      publishedAt: parsed.data.publishedAt,
    });
    revalidatePath("/");
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : "Failed to archive news";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
