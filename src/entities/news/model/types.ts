export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string | null;
};

export type ArchivedNewsItem = NewsItem & {
  archivedAt: string;
};

export type NewsPage = {
  items: NewsItem[];
  nextOffset: number;
  hasMore: boolean;
};
