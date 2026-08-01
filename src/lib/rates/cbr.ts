import { REVALIDATE_SECONDS } from "@/lib/constants";
import type { ExchangeRates } from "@/lib/types";

type CbrValute = {
  CharCode: string;
  Nominal: number;
  Value: number;
};

type CbrDaily = {
  Date: string;
  Valute: Record<string, CbrValute>;
};

const CBR_URL = "https://www.cbr-xml-daily.ru/daily_json.js";

function rubPerUnit(valute: CbrValute | undefined): number {
  if (!valute || valute.Nominal <= 0) {
    throw new Error("CBR rate is missing or invalid");
  }
  return valute.Value / valute.Nominal;
}

/** Fetch USD/RUB/VND rates from CBR with 1h revalidation. */
export async function fetchCbrRates(): Promise<ExchangeRates> {
  const response = await fetch(CBR_URL, {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["rates"] },
  });

  if (!response.ok) {
    throw new Error(`CBR request failed: ${response.status}`);
  }

  const data = (await response.json()) as CbrDaily;
  const usd = data.Valute.USD;
  const vnd = data.Valute.VND;

  return {
    usdToRub: rubPerUnit(usd),
    vndToRub: rubPerUnit(vnd),
    date: data.Date,
    fetchedAt: new Date().toISOString(),
  };
}
