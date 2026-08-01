import type { BusinessHourPeriod } from "@/types/businessHours";
import { BUSINESS_WEEK_DAYS } from "@/types/businessHours";

export type BusinessOpenStatus = {
  isOpen: boolean;
  label: string;
};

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

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = parts.find((part) => part.type === "weekday")?.value;
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  const currentTime = `${hour}:${minute}`;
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
  const todayPeriods = periods
    .filter((period) => period.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.opensAt.localeCompare(b.opensAt));

  const activePeriod = todayPeriods.find(
    (period) => currentTime >= period.opensAt && currentTime < period.closesAt,
  );

  if (activePeriod) {
    const isOpen24Hours =
      activePeriod.opensAt === "00:00" &&
      activePeriod.closesAt === "23:59";

    return {
      isOpen: true,
      label: isOpen24Hours
        ? "Abierto 24 horas"
        : `Abierto · cierra ${activePeriod.closesAt}`,
    };
  }

  const nextToday = todayPeriods.find((period) => currentTime < period.opensAt);
  if (nextToday) {
    return {
      isOpen: false,
      label: `Cerrado · abre ${nextToday.opensAt}`,
    };
  }

  return { isOpen: false, label: "Cerrado ahora" };
}

export function formatBusinessHoursDay(
  dayOfWeek: number,
  periods: BusinessHourPeriod[],
): string {
  const dayPeriods = periods.filter(
    (period) => period.dayOfWeek === dayOfWeek,
  );

  if (dayPeriods.length === 0) {
    return "Cerrado";
  }

  if (
    dayPeriods.length === 1 &&
    dayPeriods[0].opensAt === "00:00" &&
    dayPeriods[0].closesAt === "23:59"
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
