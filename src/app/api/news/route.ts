import { NextResponse } from "next/server";

import { AuthError, requireUser } from "@/lib/auth/session";
import { REVALIDATE_SECONDS } from "@/lib/constants";
import {
  filterActiveNews,
  newsArchiveRepository,
} from "@/features/news-archive";
import {
  fetchNewsFeed,
  NEWS_FEED_POOL_SIZE,
  NEWS_PAGE_SIZE,
} from "@/features/news-feed";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const offset = Math.max(
      0,
      Number.parseInt(searchParams.get("offset") ?? "0", 10) || 0,
    );
    const limit = Math.min(
      50,
      Math.max(
        1,
        Number.parseInt(
          searchParams.get("limit") ?? String(NEWS_PAGE_SIZE),
          10,
        ) || NEWS_PAGE_SIZE,
      ),
    );

    const [feed, hiddenIds] = await Promise.all([
      fetchNewsFeed(NEWS_FEED_POOL_SIZE),
      newsArchiveRepository.findHiddenIds(user.id),
    ]);
    const all = filterActiveNews(feed, hiddenIds);
    const items = all.slice(offset, offset + limit);
    const nextOffset = offset + items.length;

    return NextResponse.json(
      {
        items,
        offset,
        nextOffset,
        hasMore: nextOffset < all.length,
        total: all.length,
        source: "Google News + VnExpress RSS",
      },
      {
        headers: {
          "Cache-Control": `private, max-age=60, stale-while-revalidate=${REVALIDATE_SECONDS}`,
        },
      },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : "Failed to load news";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
