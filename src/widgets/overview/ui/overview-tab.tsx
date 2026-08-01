"use client";

import { NewsSection } from "@/features/news-feed";
import { formatRate } from "@/lib/money";
import type { ExchangeRates } from "@/lib/types";

type OverviewTabProps = {
  rates: ExchangeRates;
};

export function OverviewTab({ rates }: OverviewTabProps) {
  return (
    <div className="flex flex-col gap-6">
      <section className="glass-panel rounded-[28px] p-6 sm:p-8">
        <h2 className="px-0.5 text-xl font-semibold text-white">Курсы ЦБ</h2>
        <p className="mt-2 px-0.5 text-sm leading-relaxed text-white/50">
          Актуальные курсы для USD и VND относительно рубля. Ревалидация — раз в
          час.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/20 px-5 py-2.5 text-sm text-fuchsia-100 shadow-[0_0_20px_rgba(217,70,239,0.25)]">
            1 USD = {formatRate(rates.usdToRub, "RUB")}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm text-white/85">
            1 VND = {formatRate(rates.vndToRub, "RUB")}
          </span>
          <span className="rounded-full border border-white/10 px-5 py-2.5 text-sm text-white/50">
            Обновлено {new Date(rates.fetchedAt).toLocaleString("ru-RU")}
          </span>
        </div>
      </section>

      <NewsSection />
    </div>
  );
}
