import { retaToday } from "@/lib/travelerRequestMatching";

type BlockedPeriod = { startDate: string; endDate: string };

function nextDay(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

export function getSummerAvailability(
  blockedPeriods: readonly BlockedPeriod[] = [],
  today = retaToday(),
) {
  const year = Number(today.slice(0, 4));
  const summerYear = today >= `${year}-03-01` ? year + 1 : year;
  const januaryStart = `${summerYear}-01-01`;
  const januaryEnd = `${summerYear}-01-31`;
  const februaryStart = `${summerYear}-02-01`;
  const februaryEnd = new Date(Date.UTC(summerYear, 2, 0)).toISOString().slice(0, 10);

  const sortedPeriods = blockedPeriods
    .filter(({ startDate, endDate }) => startDate <= februaryEnd && endDate >= januaryStart)
    .map(({ startDate, endDate }) => ({
      startDate: startDate < januaryStart ? januaryStart : startDate,
      endDate: endDate > februaryEnd ? februaryEnd : endDate,
    }))
    .sort((first, second) => first.startDate.localeCompare(second.startDate));

  const periods: BlockedPeriod[] = [];
  for (const period of sortedPeriods) {
    const previous = periods.at(-1);
    if (!previous || period.startDate > nextDay(previous.endDate)) {
      periods.push(period);
    } else if (period.endDate > previous.endDate) {
      previous.endDate = period.endDate;
    }
  }

  const januaryOccupied = periods.some(({ startDate, endDate }) =>
    startDate === januaryStart && endDate >= januaryEnd,
  );
  const februaryOccupied = periods.some(({ startDate, endDate }) =>
    startDate <= februaryStart && endDate === februaryEnd,
  );

  const label = januaryOccupied && februaryOccupied
    ? "Enero y febrero ocupados"
    : januaryOccupied
      ? "Enero ocupado"
      : februaryOccupied ? "Febrero ocupado" : null;

  return { label, periods };
}

export function formatSummerBlockedPeriod({ startDate, endDate }: BlockedPeriod) {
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
