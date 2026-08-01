/** Stems / phrases for expat & visa topics (matched in title + summary). */
const STEMS = [
  "экспат",
  "expat",
  "иностранец",
  "иностранц",
  "иностранн",
  "виза",
  "визы",
  "визу",
  "визов",
  "e-visa",
  "evisa",
  "внж",
  "рвп",
  "вид на жительство",
  "разрешение на проживание",
  "разрешение на работу",
  "work permit",
  "residence permit",
  "temporary residence",
  "эмигрант",
  "эмиграц",
  "иммигрант",
  "иммиграц",
  "мигрант",
  "миграц",
  "релокац",
  "релокант",
  "гражданств",
  "паспорт",
  "консульств",
  "депортац",
  "выдворен",
] as const;

/** Short tokens — only as whole words to avoid false positives. */
const WHOLE_WORDS = ["visa", "trc", "турист", "туристов", "переезд"] as const;

function normalize(value: string): string {
  return value.toLowerCase().replaceAll("ё", "е");
}

export function isImportantNews(title: string, summary = ""): boolean {
  const text = normalize(`${title} ${summary}`);
  if (STEMS.some((stem) => text.includes(normalize(stem)))) return true;
  return WHOLE_WORDS.some((word) =>
    new RegExp(`(?:^|[^\\p{L}\\p{N}])${word}(?:$|[^\\p{L}\\p{N}])`, "iu").test(
      text,
    ),
  );
}
