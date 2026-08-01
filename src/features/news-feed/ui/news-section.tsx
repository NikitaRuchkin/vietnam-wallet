"use client";

import { useCallback, useEffect, useState } from "react";

import type { ArchivedNewsItem, NewsItem } from "@/entities/news";
import {
  archiveNewsItem,
  dismissNewsItem,
  fetchNewsArchive,
  fetchNewsPage,
  restoreNewsItem,
} from "@/features/news-feed/api/client";
import { NEWS_PAGE_SIZE } from "@/features/news-feed/config";
import {
  NewsCard,
  type NewsSwipeAction,
} from "@/features/news-feed/ui/news-card";

type SubTab = "feed" | "archive";

export function NewsSection() {
  const [subTab, setSubTab] = useState<SubTab>("feed");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [archive, setArchive] = useState<ArchivedNewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingArchive, setLoadingArchive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const loadNews = useCallback(async () => {
    setLoadingNews(true);
    setError(null);
    try {
      const data = await fetchNewsPage(0);
      setNews(data.items);
      setNextOffset(data.nextOffset);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки новостей");
    } finally {
      setLoadingNews(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const data = await fetchNewsPage(nextOffset);
      setNews((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...data.items.filter((item) => !seen.has(item.id))];
      });
      setNextOffset(data.nextOffset);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки новостей");
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, nextOffset]);

  const loadArchive = useCallback(async () => {
    setLoadingArchive(true);
    setError(null);
    try {
      setArchive(await fetchNewsArchive());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки архива");
    } finally {
      setLoadingArchive(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  useEffect(() => {
    if (subTab === "archive") void loadArchive();
  }, [subTab, loadArchive]);

  const onSwipeAway = async (item: NewsItem, action: NewsSwipeAction) => {
    setBusyId(item.id);
    setNews((prev) => prev.filter((n) => n.id !== item.id));
    setNextOffset((offset) => Math.max(0, offset - 1));
    try {
      if (action === "archive") await archiveNewsItem(item);
      else await dismissNewsItem(item);
    } catch {
      setNews((prev) => [item, ...prev]);
      setNextOffset((offset) => offset + 1);
      throw new Error(`${action} failed`);
    } finally {
      setBusyId(null);
    }
  };

  const onRestore = async (item: NewsItem) => {
    setBusyId(item.id);
    try {
      await restoreNewsItem(item.id);
      setArchive((prev) => prev.filter((n) => n.id !== item.id));
      await loadNews();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка восстановления");
    } finally {
      setBusyId(null);
    }
  };

  const tabClass = (active: boolean) =>
    `rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${
      active
        ? "bg-fuchsia-500/25 text-fuchsia-100"
        : "bg-white/5 text-white/55 hover:text-white"
    }`;

  return (
    <section className="glass-panel rounded-[28px] p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2 px-0.5">
          <h2 className="text-xl font-semibold text-white">Новости</h2>
          <p className="text-sm leading-relaxed text-white/50">
            Google News и VnExpress (RSS). Влево — в архив на 7 дней, вправо —
            убрать из ленты. По {NEWS_PAGE_SIZE} новостей. Красная рамка — визы,
            экспаты, миграция.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("feed")}
            className={tabClass(subTab === "feed")}
          >
            Лента
          </button>
          <button
            type="button"
            onClick={() => setSubTab("archive")}
            className={tabClass(subTab === "archive")}
          >
            Архив
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col">
        {error ? (
          <p className="mb-3 px-0.5 text-sm text-rose-300">{error}</p>
        ) : null}

        {subTab === "feed" ? (
          <>
            {loadingNews ? (
              <p className="px-0.5 text-sm text-white/45">Загрузка…</p>
            ) : null}
            {!loadingNews && news.length === 0 && !error ? (
              <p className="px-0.5 text-sm text-white/45">
                Нет новых новостей — всё в архиве или лента пуста.
              </p>
            ) : null}
            {news.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                mode="feed"
                busy={busyId === item.id}
                onSwipeAway={onSwipeAway}
              />
            ))}
            {hasMore && !loadingNews ? (
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void loadMore()}
                className="mt-1 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 transition-colors duration-200 hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                {loadingMore ? "Загрузка…" : "Показать ещё"}
              </button>
            ) : null}
          </>
        ) : (
          <>
            {loadingArchive ? (
              <p className="px-0.5 text-sm text-white/45">Загрузка архива…</p>
            ) : null}
            {!loadingArchive && archive.length === 0 && !error ? (
              <p className="px-0.5 text-sm text-white/45">
                Архив пуст. Новости хранятся здесь 7 дней, затем удаляются.
              </p>
            ) : null}
            {!loadingArchive && archive.length > 0 ? (
              <p className="mb-3 px-0.5 text-xs text-white/40">
                Хранятся 7 дней с момента попадания в архив
              </p>
            ) : null}
            {archive.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                mode="archive"
                busy={busyId === item.id}
                onRestore={onRestore}
              />
            ))}
          </>
        )}
      </div>
    </section>
  );
}
