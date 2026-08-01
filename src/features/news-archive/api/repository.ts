import { NEWS_ARCHIVE_TTL_DAYS } from "@/features/news-archive/config";
import { prisma } from "@/lib/db/prisma";
import type { ArchivedNewsItem, NewsItem } from "@/entities/news";

export type NewsHideKind = "archived" | "dismissed";

export type ArchiveNewsInput = {
  newsId: string;
  title: string;
  summary?: string;
  url: string;
  source?: string;
  publishedAt?: string | null;
};

function cutoff(): Date {
  const date = new Date();
  date.setDate(date.getDate() - NEWS_ARCHIVE_TTL_DAYS);
  return date;
}

function toArchived(row: {
  newsId: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: Date | null;
  archivedAt: Date;
}): ArchivedNewsItem {
  return {
    id: row.newsId,
    title: row.title,
    summary: row.summary,
    url: row.url,
    source: row.source,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    archivedAt: row.archivedAt.toISOString(),
  };
}

async function upsertHidden(
  userId: string,
  kind: NewsHideKind,
  input: ArchiveNewsInput,
): Promise<ArchivedNewsItem> {
  await newsArchiveRepository.purgeExpired(userId);
  const publishedAt =
    input.publishedAt != null && input.publishedAt !== ""
      ? new Date(input.publishedAt)
      : null;
  const safeDate =
    publishedAt && !Number.isNaN(publishedAt.getTime()) ? publishedAt : null;

  const row = await prisma.newsArchive.upsert({
    where: { userId_newsId: { userId, newsId: input.newsId } },
    create: {
      userId,
      newsId: input.newsId,
      kind,
      title: input.title,
      summary: input.summary ?? "",
      url: input.url,
      source: input.source ?? "",
      publishedAt: safeDate,
    },
    update: {
      kind,
      title: input.title,
      summary: input.summary ?? "",
      url: input.url,
      source: input.source ?? "",
      archivedAt: new Date(),
    },
  });
  return toArchived(row);
}

export const newsArchiveRepository = {
  async purgeExpired(userId?: string): Promise<number> {
    const result = await prisma.newsArchive.deleteMany({
      where: {
        archivedAt: { lt: cutoff() },
        ...(userId ? { userId } : {}),
      },
    });
    return result.count;
  },

  /** IDs hidden from feed (archived + dismissed). */
  async findHiddenIds(userId: string): Promise<Set<string>> {
    await this.purgeExpired(userId);
    const rows = await prisma.newsArchive.findMany({
      where: { userId },
      select: { newsId: true },
    });
    return new Set(rows.map((row) => row.newsId));
  },

  async findAll(userId: string): Promise<ArchivedNewsItem[]> {
    await this.purgeExpired(userId);
    const rows = await prisma.newsArchive.findMany({
      where: { userId, kind: "archived" },
      orderBy: { archivedAt: "desc" },
    });
    return rows.map(toArchived);
  },

  archive(userId: string, input: ArchiveNewsInput) {
    return upsertHidden(userId, "archived", input);
  },

  dismiss(userId: string, input: ArchiveNewsInput) {
    return upsertHidden(userId, "dismissed", input);
  },

  async remove(userId: string, newsId: string): Promise<boolean> {
    const result = await prisma.newsArchive.deleteMany({
      where: { userId, newsId },
    });
    return result.count > 0;
  },
};

export function filterActiveNews(
  items: NewsItem[],
  hiddenIds: Set<string>,
): NewsItem[] {
  return items.filter((item) => !hiddenIds.has(item.id));
}
