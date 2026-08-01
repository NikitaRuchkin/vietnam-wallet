import { createHash } from "node:crypto";

import Parser from "rss-parser";

import type { NewsItem } from "@/entities/news";
import { NEWS_FEED_POOL_SIZE } from "@/features/news-feed/config";
import { translateNewsItems } from "@/features/news-feed/lib/translate";
import { REVALIDATE_SECONDS } from "@/lib/constants";

const parser = new Parser({
  timeout: 12000,
  headers: {
    "User-Agent": "VietnamWallet/1.0 (+local)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
});

const FEEDS = [
  {
    source: "Google News",
    url: "https://news.google.com/rss/search?q=%D0%92%D1%8C%D0%B5%D1%82%D0%BD%D0%B0%D0%BC&hl=ru&gl=RU&ceid=RU:ru",
  },
  {
    source: "Google News",
    url: "https://news.google.com/rss/search?q=%D0%BA%D1%83%D1%80%D1%81%20%D0%B4%D0%BE%D0%BB%D0%BB%D0%B0%D1%80%D0%B0%20OR%20VND%20OR%20%D0%B4%D0%BE%D0%BD%D0%B3&hl=ru&gl=RU&ceid=RU:ru",
  },
  {
    source: "VnExpress",
    url: "https://vnexpress.net/rss/tin-moi-nhat.rss",
  },
] as const;

type CacheEntry = { at: number; items: NewsItem[] };
let feedCache: CacheEntry | null = null;
let feedInflight: Promise<NewsItem[]> | null = null;

function newsIdFromUrl(url: string): string {
  return createHash("sha256").update(url).digest("hex").slice(0, 24);
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function publishedTime(value: string | null): number {
  if (!value) return 0;
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

async function loadFeed(limit: number): Promise<NewsItem[]> {
  const batches = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const response = await fetch(feed.url, {
        next: { revalidate: REVALIDATE_SECONDS, tags: ["news"] },
        headers: {
          "User-Agent": "VietnamWallet/1.0 (+local)",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
      });
      if (!response.ok) throw new Error(`Feed failed: ${feed.url}`);

      const parsed = await parser.parseString(await response.text());
      return (parsed.items ?? [])
        .filter((item) => item.title && item.link)
        .map((item) => {
          const url = item.link!;
          return {
            id: newsIdFromUrl(url),
            title: stripHtml(item.title!),
            summary: stripHtml(item.contentSnippet || item.content || "").slice(
              0,
              280,
            ),
            url,
            source: feed.source,
            publishedAt: item.isoDate ?? item.pubDate ?? null,
          } satisfies NewsItem;
        });
    }),
  );

  const merged: NewsItem[] = [];
  const seen = new Set<string>();

  for (const batch of batches) {
    if (batch.status !== "fulfilled") continue;
    for (const item of batch.value) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }
  }

  merged.sort(
    (a, b) => publishedTime(b.publishedAt) - publishedTime(a.publishedAt),
  );
  return translateNewsItems(merged.slice(0, limit));
}

/** In-process cache so pagination doesn’t re-translate the whole pool. */
export async function fetchNewsFeed(
  limit = NEWS_FEED_POOL_SIZE,
): Promise<NewsItem[]> {
  const now = Date.now();
  if (
    feedCache &&
    feedCache.items.length >= limit &&
    now - feedCache.at < REVALIDATE_SECONDS * 1000
  ) {
    return feedCache.items.slice(0, limit);
  }

  if (!feedInflight) {
    feedInflight = loadFeed(Math.max(limit, NEWS_FEED_POOL_SIZE))
      .then((items) => {
        feedCache = { at: Date.now(), items };
        return items;
      })
      .finally(() => {
        feedInflight = null;
      });
  }

  const items = await feedInflight;
  return items.slice(0, limit);
}
