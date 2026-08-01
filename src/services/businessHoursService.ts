import {
  findBusinessHours,
  replaceBusinessHours,
} from "@/repositories/businessHoursRepository";
import type {
  BusinessHourPeriod,
  SaveBusinessHourPeriodInput,
} from "@/types/businessHours";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MINUTES_PER_DAY = 24 * 60;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY;

type WeeklyInterval = {
  start: number;
  end: number;
};

export class BusinessHoursServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BusinessHoursServiceError";
  }
}

function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function toWeeklyInterval(
  period: SaveBusinessHourPeriodInput,
): WeeklyInterval {
  const opensAt = timeToMinutes(period.opensAt);
  const closesAt = timeToMinutes(period.closesAt);
  const start = period.dayOfWeek * MINUTES_PER_DAY + opensAt;

  if (opensAt === closesAt) {
    return {
      start,
      end: start + MINUTES_PER_DAY,
    };
  }

  return {
    start,
    end:
      closesAt > opensAt
        ? period.dayOfWeek * MINUTES_PER_DAY + closesAt
        : (period.dayOfWeek + 1) * MINUTES_PER_DAY + closesAt,
  };
}

function validateNoOverlaps(
  periods: SaveBusinessHourPeriodInput[],
): void {
  const intervals = periods.map(toWeeklyInterval);

  const comparableIntervals = [
    ...intervals,
    ...intervals.map((interval) => ({
      start: interval.start + MINUTES_PER_WEEK,
      end: interval.end + MINUTES_PER_WEEK,
    })),
  ].sort((first, second) => first.start - second.start);

  for (
    let index = 1;
    index < comparableIntervals.length;
    index += 1
  ) {
    const previous = comparableIntervals[index - 1];
    const current = comparableIntervals[index];

    if (
      current.start < previous.end &&
      current.start < MINUTES_PER_WEEK * 2
    ) {
      throw new BusinessHoursServiceError(
        "Hay horarios superpuestos. Revisá también los intervalos que continúan después de la medianoche.",
      );
    }
  }
}

export async function getBusinessHours(
  establishmentId: string,
): Promise<BusinessHourPeriod[]> {
  if (!establishmentId.trim()) {
    return [];
  }

  return findBusinessHours(establishmentId);
}

export async function saveBusinessHours(
  establishmentId: string,
  periods: SaveBusinessHourPeriodInput[],
): Promise<void> {
  if (!establishmentId.trim()) {
    throw new BusinessHoursServiceError(
      "No pudimos identificar el negocio.",
    );
  }

  const normalized = periods.map((period) => ({
    dayOfWeek: period.dayOfWeek,
    opensAt: period.opensAt.trim(),
    closesAt: period.closesAt.trim(),
  }));

  for (const period of normalized) {
    if (
      !Number.isInteger(period.dayOfWeek) ||
      period.dayOfWeek < 0 ||
      period.dayOfWeek > 6 ||
      !TIME_PATTERN.test(period.opensAt) ||
      !TIME_PATTERN.test(period.closesAt)
    ) {
      throw new BusinessHoursServiceError(
        "Revisá los días y horarios ingresados.",
      );
    }
  }

  for (let day = 0; day <= 6; day += 1) {
    const dayPeriodCount = normalized.filter(
      (period) => period.dayOfWeek === day,
    ).length;

    if (dayPeriodCount > 2) {
      throw new BusinessHoursServiceError(
        "Solo se permiten hasta dos intervalos por día.",
      );
    }
  }

  validateNoOverlaps(normalized);

  await replaceBusinessHours(establishmentId, normalized);
}
