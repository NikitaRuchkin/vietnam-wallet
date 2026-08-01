const CYRILLIC_RE = /[\u0400-\u04FF]/g;

function looksLikeRussian(text: string): boolean {
  const letters = text.replace(/[^\p{L}]/gu, "");
  if (letters.length < 3) return true;
  return (text.match(CYRILLIC_RE)?.length ?? 0) / letters.length >= 0.4;
}

async function translateViaGoogle(text: string): Promise<string | null> {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", "auto");
  url.searchParams.set("tl", "ru");
  url.searchParams.set("dt", "t");
  url.searchParams.set("q", text);

  const response = await fetch(url, {
    headers: { "User-Agent": "VietnamWallet/1.0 (+local)" },
    next: { revalidate: 86400 },
  });
  if (!response.ok) return null;

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

  return (
    (data[0] as unknown[])
      .map((chunk) =>
        Array.isArray(chunk) && typeof chunk[0] === "string" ? chunk[0] : "",
      )
      .join("")
      .trim() || null
  );
}

async function translateViaMyMemory(text: string): Promise<string | null> {
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", text.slice(0, 450));
  url.searchParams.set("langpair", "autodetect|ru");

  const response = await fetch(url, {
    headers: { "User-Agent": "VietnamWallet/1.0 (+local)" },
    next: { revalidate: 86400 },
  });
  if (!response.ok) return null;

  const translated = (
    (await response.json()) as { responseData?: { translatedText?: string } }
  ).responseData?.translatedText?.trim();

  if (!translated || translated.toUpperCase().includes("MYMEMORY")) return null;
  return translated;
}

async function translateToRussian(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed || looksLikeRussian(trimmed)) return trimmed;

  try {
    const google = await translateViaGoogle(trimmed);
    if (google) return google;
  } catch {
    /* fallback */
  }

  try {
    const memory = await translateViaMyMemory(trimmed);
    if (memory) return memory;
  } catch {
    /* keep original */
  }

  return trimmed;
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor++;
        results[index] = await mapper(items[index]!);
      }
    }),
  );

  return results;
}

export async function translateNewsItems<
  T extends { title: string; summary: string },
>(items: T[], concurrency = 4): Promise<T[]> {
  return mapPool(items, concurrency, async (item) => {
    const [title, summary] = await Promise.all([
      translateToRussian(item.title),
      item.summary ? translateToRussian(item.summary) : Promise.resolve(""),
    ]);
    return { ...item, title, summary };
  });
}
