import { retaToday } from "@/lib/travelerRequestMatching";

type BlockedPeriod = { startDate: string; endDate: string };

export const bookedSeasonLabel = "Alquilada toda la temporada";

export function getBookedSummerSeason(
  blockedPeriods: readonly BlockedPeriod[] = [],
  today = retaToday(),
): BlockedPeriod | null {
  const year = Number(today.slice(0, 4));
  const summerYear = today >= `${year}-03-01` ? year + 1 : year;
  const startDate = `${summerYear}-01-01`;
  const endDate = new Date(Date.UTC(summerYear, 2, 0)).toISOString().slice(0, 10);

  let nextUncoveredDay = startDate;
  const sortedPeriods = [...blockedPeriods].sort((first, second) =>
    first.startDate.localeCompare(second.startDate),
  );

  for (const period of sortedPeriods) {
    if (period.endDate < nextUncoveredDay) continue;
    if (period.startDate > nextUncoveredDay) return null;
    if (period.endDate >= endDate) return { startDate, endDate };

    const nextDay = new Date(`${period.endDate}T00:00:00Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    nextUncoveredDay = nextDay.toISOString().slice(0, 10);
  }

  return null;
}

export function formatBookedSummerSeason({ startDate, endDate }: BlockedPeriod) {
  const formatter = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return formatter.formatRange(
    new Date(`${startDate}T00:00:00Z`),
    new Date(`${endDate}T00:00:00Z`),
  );
}
