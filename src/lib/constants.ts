/** ISR / fetch revalidation: 1 hour */
export const REVALIDATE_SECONDS = 3600;

export const CURRENCIES = ["RUB", "USD", "VND"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

/** Budget / expense modals: rubles first */
export const FORM_CURRENCY_ORDER: CurrencyCode[] = ["RUB", "USD", "VND"];

/** Converter screen: dong → rubles → dollars */
export const CONVERTER_CURRENCY_ORDER: CurrencyCode[] = ["VND", "RUB", "USD"];

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  USD: "USD",
  RUB: "RUB",
  VND: "VND",
};

export const CURRENCY_HINTS: Record<CurrencyCode, string> = {
  USD: "Доллары",
  RUB: "Рубли",
  VND: "Вьетнамские донги",
};
