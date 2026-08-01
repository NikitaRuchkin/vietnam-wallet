import type { ArchivedNewsItem, NewsItem, NewsPage } from "@/entities/news";
import { NEWS_PAGE_SIZE } from "@/features/news-feed/config";

export async function fetchNewsPage(
  offset: number,
  limit = NEWS_PAGE_SIZE,
): Promise<NewsPage> {
  const response = await fetch(`/api/news?offset=${offset}&limit=${limit}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Не удалось загрузить новости");
  return (await response.json()) as NewsPage;
}

export async function fetchNewsArchive(): Promise<ArchivedNewsItem[]> {
  const response = await fetch("/api/news/archive", { cache: "no-store" });
  if (!response.ok) throw new Error("Не удалось загрузить архив");
  const data = (await response.json()) as { items: ArchivedNewsItem[] };
  return data.items;
}

export async function archiveNewsItem(item: NewsItem): Promise<void> {
  const response = await fetch("/api/news/archive", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  if (!response.ok) throw new Error("Не удалось отправить в архив");
}

export async function dismissNewsItem(item: NewsItem): Promise<void> {
  const response = await fetch("/api/news/dismiss", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  if (!response.ok) throw new Error("Не удалось удалить новость");
}

export async function restoreNewsItem(newsId: string): Promise<void> {
  const response = await fetch(
    `/api/news/archive/${encodeURIComponent(newsId)}`,
    { method: "DELETE" },
  );
  if (!response.ok) throw new Error("Не удалось вернуть из архива");
}
