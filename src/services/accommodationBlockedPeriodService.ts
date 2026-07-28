import {
  createAccommodationBlockedPeriod,
  findAccommodationBlockedPeriodById,
  findAccommodationBlockedPeriods,
  removeAccommodationBlockedPeriod,
  updateAccommodationBlockedPeriod,
  findPublicAccommodationBlockedPeriods
} from "@/repositories/accommodationBlockedPeriodRepository";

import type {
  AccommodationBlockedPeriod,
  CreateAccommodationBlockedPeriodInput,
  UpdateAccommodationBlockedPeriodInput,
} from "@/types/accommodationBlockedPeriod";

const MAX_NOTE_LENGTH = 300;

type AccommodationBlockedPeriodServiceErrorCode =
  | "INVALID_ACCOMMODATION_ID"
  | "INVALID_PERIOD_ID"
  | "INVALID_START_DATE"
  | "INVALID_END_DATE"
  | "INVALID_DATE_RANGE"
  | "NOTE_TOO_LONG"
  | "PERIOD_NOT_FOUND"
  | "OVERLAPPING_PERIOD"
  | "LOAD_PERIODS_FAILED"
  | "CREATE_PERIOD_FAILED"
  | "UPDATE_PERIOD_FAILED"
  | "DELETE_PERIOD_FAILED";

export class AccommodationBlockedPeriodServiceError extends Error {
  constructor(
    public readonly code:
      AccommodationBlockedPeriodServiceErrorCode,
    message: string,
  ) {
    super(message);

    this.name =
      "AccommodationBlockedPeriodServiceError";
  }
}

function isValidDateString(
  value: string,
): boolean {
  const datePattern =
    /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(value)) {
    return false;
  }

  const [year, month, day] = value
    .split("-")
    .map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day),
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateAccommodationId(
  accommodationId: string,
): void {
  if (!accommodationId.trim()) {
    throw new AccommodationBlockedPeriodServiceError(
      "INVALID_ACCOMMODATION_ID",
      "No pudimos identificar el alojamiento.",
    );
  }
}

function validatePeriodId(
  blockedPeriodId: string,
): void {
  if (!blockedPeriodId.trim()) {
    throw new AccommodationBlockedPeriodServiceError(
      "INVALID_PERIOD_ID",
      "No pudimos identificar el período bloqueado.",
    );
  }
}

function validatePeriodData(
  startDate: string,
  endDate: string,
  note?: string,
): void {
  if (!isValidDateString(startDate)) {
    throw new AccommodationBlockedPeriodServiceError(
      "INVALID_START_DATE",
      "Seleccioná una fecha de inicio válida.",
    );
  }

  if (!isValidDateString(endDate)) {
    throw new AccommodationBlockedPeriodServiceError(
      "INVALID_END_DATE",
      "Seleccioná una fecha de finalización válida.",
    );
  }

  if (endDate < startDate) {
    throw new AccommodationBlockedPeriodServiceError(
      "INVALID_DATE_RANGE",
      "La fecha de finalización no puede ser anterior a la fecha de inicio.",
    );
  }

  if (
    note &&
    note.trim().length > MAX_NOTE_LENGTH
  ) {
    throw new AccommodationBlockedPeriodServiceError(
      "NOTE_TOO_LONG",
      `La nota no puede superar los ${MAX_NOTE_LENGTH} caracteres.`,
    );
  }
}

function isOverlappingPeriodError(
  error: unknown,
): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  return (
    error.message.includes(
      "accommodation_blocked_periods_no_overlap",
    ) ||
    error.message.includes(
      "conflicting key value violates exclusion constraint",
    )
  );
}

export async function getAccommodationBlockedPeriods(
  accommodationId: string,
): Promise<AccommodationBlockedPeriod[]> {
  validateAccommodationId(
    accommodationId,
  );

  try {
    return await findAccommodationBlockedPeriods(
      accommodationId,
    );
  } catch (error) {
    console.error(
      "Could not load accommodation blocked periods:",
      error,
    );

    throw new AccommodationBlockedPeriodServiceError(
      "LOAD_PERIODS_FAILED",
      "No pudimos cargar el calendario del alojamiento.",
    );
  }
}

export async function createAccommodationBlockedPeriodService(
  input: CreateAccommodationBlockedPeriodInput,
): Promise<AccommodationBlockedPeriod> {
  const accommodationId =
    input.accommodationId.trim();

  const startDate =
    input.startDate.trim();

  const endDate =
    input.endDate.trim();

  const note =
    input.note?.trim() || undefined;

  validateAccommodationId(
    accommodationId,
  );

  validatePeriodData(
    startDate,
    endDate,
    note,
  );

  try {
    return await createAccommodationBlockedPeriod({
      accommodationId,
      startDate,
      endDate,
      note,
    });
  } catch (error) {
    if (isOverlappingPeriodError(error)) {
      throw new AccommodationBlockedPeriodServiceError(
        "OVERLAPPING_PERIOD",
        "Las fechas seleccionadas se superponen con otro período bloqueado.",
      );
    }

    console.error(
      "Could not create accommodation blocked period:",
      error,
    );

    throw new AccommodationBlockedPeriodServiceError(
      "CREATE_PERIOD_FAILED",
      "No pudimos bloquear las fechas seleccionadas.",
    );
  }
}

export async function updateAccommodationBlockedPeriodService(
  input: UpdateAccommodationBlockedPeriodInput,
): Promise<AccommodationBlockedPeriod> {
  const blockedPeriodId =
    input.id.trim();

  const startDate =
    input.startDate.trim();

  const endDate =
    input.endDate.trim();

  const note =
    input.note?.trim() || undefined;

  validatePeriodId(
    blockedPeriodId,
  );

  validatePeriodData(
    startDate,
    endDate,
    note,
  );

  let existingPeriod:
    | AccommodationBlockedPeriod
    | null;

  try {
    existingPeriod =
      await findAccommodationBlockedPeriodById(
        blockedPeriodId,
      );
  } catch (error) {
    console.error(
      "Could not verify accommodation blocked period:",
      error,
    );

    throw new AccommodationBlockedPeriodServiceError(
      "UPDATE_PERIOD_FAILED",
      "No pudimos verificar el período bloqueado.",
    );
  }

  if (!existingPeriod) {
    throw new AccommodationBlockedPeriodServiceError(
      "PERIOD_NOT_FOUND",
      "El período bloqueado no existe o ya fue eliminado.",
    );
  }

  try {
    return await updateAccommodationBlockedPeriod({
      id: blockedPeriodId,
      startDate,
      endDate,
      note,
    });
  } catch (error) {
    if (isOverlappingPeriodError(error)) {
      throw new AccommodationBlockedPeriodServiceError(
        "OVERLAPPING_PERIOD",
        "Las fechas seleccionadas se superponen con otro período bloqueado.",
      );
    }

    console.error(
      "Could not update accommodation blocked period:",
      error,
    );

    throw new AccommodationBlockedPeriodServiceError(
      "UPDATE_PERIOD_FAILED",
      "No pudimos actualizar el período bloqueado.",
    );
  }
}

export async function deleteAccommodationBlockedPeriodService(
  blockedPeriodId: string,
): Promise<void> {
  const normalizedPeriodId =
    blockedPeriodId.trim();

  validatePeriodId(
    normalizedPeriodId,
  );

  let existingPeriod:
    | AccommodationBlockedPeriod
    | null;

  try {
    existingPeriod =
      await findAccommodationBlockedPeriodById(
        normalizedPeriodId,
      );
  } catch (error) {
    console.error(
      "Could not verify accommodation blocked period:",
      error,
    );

    throw new AccommodationBlockedPeriodServiceError(
      "DELETE_PERIOD_FAILED",
      "No pudimos verificar el período bloqueado.",
    );
  }

  if (!existingPeriod) {
    throw new AccommodationBlockedPeriodServiceError(
      "PERIOD_NOT_FOUND",
      "El período bloqueado no existe o ya fue eliminado.",
    );
  }

  try {
    await removeAccommodationBlockedPeriod(
      normalizedPeriodId,
    );
  } catch (error) {
    console.error(
      "Could not delete accommodation blocked period:",
      error,
    );

    throw new AccommodationBlockedPeriodServiceError(
      "DELETE_PERIOD_FAILED",
      "No pudimos eliminar el período bloqueado.",
    );
  }
}

export type PublicAccommodationBlockedPeriod = {
  startDate: string;
  endDate: string;
};

export async function getPublicAccommodationBlockedPeriods(
  accommodationId: string,
): Promise<PublicAccommodationBlockedPeriod[]> {
  if (!accommodationId) {
    return [];
  }

  const periods =
    await findPublicAccommodationBlockedPeriods(
      accommodationId,
    );

  return periods.map((period) => ({
    startDate: period.start_date,
    endDate: period.end_date,
  }));
}