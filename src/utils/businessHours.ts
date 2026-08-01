import type { BusinessHourPeriod } from "@/types/businessHours";
import { BUSINESS_WEEK_DAYS } from "@/types/businessHours";

const MINUTES_PER_DAY = 24 * 60;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;

export type BusinessOpenStatus = {
  isOpen: boolean;
  label: string;
};

type WeeklyInterval = {
  period: BusinessHourPeriod;
  start: number;
  end: number;
};

function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function toWeeklyInterval(
  period: BusinessHourPeriod,
): WeeklyInterval {
  const opensAt = timeToMinutes(period.opensAt);
  const closesAt = timeToMinutes(period.closesAt);
  const start = period.dayOfWeek * MINUTES_PER_DAY + opensAt;

  if (opensAt === closesAt) {
    return {
      period,
      start,
      end: start + MINUTES_PER_DAY,
    };
  }

  return {
    period,
    start,
    end:
      closesAt > opensAt
        ? period.dayOfWeek * MINUTES_PER_DAY + closesAt
        : (period.dayOfWeek + 1) * MINUTES_PER_DAY + closesAt,
  };
}

function getCurrentWeekMinute(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = parts.find((part) => part.type === "weekday")?.value;
  const hour = Number(
    parts.find((part) => part.type === "hour")?.value ?? "0",
  );
  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? "0",
  );

  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const dayOfWeek = weekday ? dayMap[weekday] : now.getDay();
  return dayOfWeek * MINUTES_PER_DAY + hour * 60 + minute;
}

export function groupBusinessHours(
  periods: BusinessHourPeriod[],
): Map<number, BusinessHourPeriod[]> {
  const grouped = new Map<number, BusinessHourPeriod[]>();

  for (const period of periods) {
    const dayPeriods = grouped.get(period.dayOfWeek) ?? [];
    dayPeriods.push(period);
    grouped.set(period.dayOfWeek, dayPeriods);
  }

  return grouped;
}

export function getBusinessOpenStatus(
  periods: BusinessHourPeriod[],
  now = new Date(),
): BusinessOpenStatus {
  if (periods.length === 0) {
    return { isOpen: false, label: "Horarios no informados" };
  }

  const currentWeekMinute = getCurrentWeekMinute(now);
  const baseIntervals = periods.map(toWeeklyInterval);
  const intervals = [
    ...baseIntervals.map((interval) => ({
      ...interval,
      start: interval.start - MINUTES_PER_WEEK,
      end: interval.end - MINUTES_PER_WEEK,
    })),
    ...baseIntervals,
    ...baseIntervals.map((interval) => ({
      ...interval,
      start: interval.start + MINUTES_PER_WEEK,
      end: interval.end + MINUTES_PER_WEEK,
    })),
  ].sort((first, second) => first.start - second.start);

  const activeInterval = intervals.find(
    (interval) =>
      currentWeekMinute >= interval.start &&
      currentWeekMinute < interval.end,
  );

  if (activeInterval) {
    const isOpen24Hours =
      activeInterval.period.opensAt === activeInterval.period.closesAt;

    return {
      isOpen: true,
      label: isOpen24Hours
        ? "Abierto 24 horas"
        : `Abierto · cierra ${activeInterval.period.closesAt}`,
    };
  }

  const nextInterval = intervals.find(
    (interval) => interval.start > currentWeekMinute,
  );

  if (nextInterval) {
    return {
      isOpen: false,
      label: `Cerrado · abre ${nextInterval.period.opensAt}`,
    };
  }

  return { isOpen: false, label: "Cerrado ahora" };
}

export function formatBusinessHoursDay(
  dayOfWeek: number,
  periods: BusinessHourPeriod[],
): string {
  const dayPeriods = periods
    .filter((period) => period.dayOfWeek === dayOfWeek)
    .sort((first, second) => first.opensAt.localeCompare(second.opensAt));

  if (dayPeriods.length === 0) {
    return "Cerrado";
  }

  if (
    dayPeriods.length === 1 &&
    dayPeriods[0].opensAt === dayPeriods[0].closesAt
  ) {
    return "Abierto 24 horas";
  }

  return dayPeriods
    .map((period) => `${period.opensAt}–${period.closesAt}`)
    .join(" · ");
}

export function getBusinessDayLabel(dayOfWeek: number): string {
  return BUSINESS_WEEK_DAYS.find((day) => day.value === dayOfWeek)?.label ?? "";
}
