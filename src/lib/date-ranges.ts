import {
  endOfMonth,
  endOfWeek,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns";

import type { PeriodFilter } from "@/lib/types";

const weekOptions = { weekStartsOn: 1 as const };

export function getPeriodRange(
  filter: PeriodFilter,
  now = new Date(),
): { start: Date; end: Date; label: string } {
  switch (filter) {
    case "current_month": {
      return {
        start: startOfMonth(now),
        end: endOfMonth(now),
        label: "Текущий месяц",
      };
    }
    case "previous_month": {
      const prev = subMonths(now, 1);
      return {
        start: startOfMonth(prev),
        end: endOfMonth(prev),
        label: "Предыдущий месяц",
      };
    }
    case "current_week": {
      return {
        start: startOfWeek(now, weekOptions),
        end: endOfWeek(now, weekOptions),
        label: "Текущая неделя",
      };
    }
    case "previous_week": {
      const prev = subWeeks(now, 1);
      return {
        start: startOfWeek(prev, weekOptions),
        end: endOfWeek(prev, weekOptions),
        label: "Предыдущая неделя",
      };
    }
  }
}

export function isInRange(isoDate: string, start: Date, end: Date): boolean {
  const t = new Date(isoDate).getTime();
  return t >= start.getTime() && t <= end.getTime();
}
