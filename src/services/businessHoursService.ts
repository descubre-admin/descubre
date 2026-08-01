import {
  findBusinessHours,
  replaceBusinessHours,
} from "@/repositories/businessHoursRepository";
import type {
  BusinessHourPeriod,
  SaveBusinessHourPeriodInput,
} from "@/types/businessHours";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export class BusinessHoursServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BusinessHoursServiceError";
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

    if (period.opensAt >= period.closesAt) {
      throw new BusinessHoursServiceError(
        "La hora de cierre debe ser posterior a la hora de apertura.",
      );
    }
  }

  for (let day = 0; day <= 6; day += 1) {
    const dayPeriods = normalized
      .filter((period) => period.dayOfWeek === day)
      .sort((a, b) => a.opensAt.localeCompare(b.opensAt));

    for (let index = 1; index < dayPeriods.length; index += 1) {
      if (dayPeriods[index].opensAt < dayPeriods[index - 1].closesAt) {
        throw new BusinessHoursServiceError(
          "Hay horarios superpuestos en un mismo día.",
        );
      }
    }
  }

  await replaceBusinessHours(establishmentId, normalized);
}
