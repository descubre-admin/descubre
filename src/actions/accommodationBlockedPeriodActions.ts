"use server";

import { revalidatePath } from "next/cache";

import {
  AccommodationBlockedPeriodServiceError,
  createAccommodationBlockedPeriodService,
  deleteAccommodationBlockedPeriodService,
} from "@/services/accommodationBlockedPeriodService";

export type AccommodationBlockedPeriodActionState = {
  success: boolean;
  message: string | null;
  error: string | null;
};

const initialErrorMessage =
  "Ocurrió un error inesperado al administrar el calendario.";

function getString(
  formData: FormData,
  fieldName: string,
): string {
  return String(
    formData.get(fieldName) ?? "",
  ).trim();
}

function revalidateCalendarPaths(
  accommodationId: string,
): void {
  revalidatePath(
    `/dashboard/establishments/${accommodationId}`,
  );

  revalidatePath(
    `/dashboard/establishments/${accommodationId}/calendar`,
  );

  revalidatePath(
    "/[citySlug]/establishments/[slug]",
    "page",
  );
}

function getActionErrorMessage(
  error: unknown,
  fallbackMessage: string,
): string {
  if (
    error instanceof
    AccommodationBlockedPeriodServiceError
  ) {
    return error.message;
  }

  console.error(
    initialErrorMessage,
    error,
  );

  return fallbackMessage;
}

export async function createAccommodationBlockedPeriodAction(
  previousState: AccommodationBlockedPeriodActionState,
  formData: FormData,
): Promise<AccommodationBlockedPeriodActionState> {
  void previousState;

  const accommodationId = getString(
    formData,
    "accommodationId",
  );

  const startDate = getString(
    formData,
    "startDate",
  );

  const endDate = getString(
    formData,
    "endDate",
  );

  const note = getString(
    formData,
    "note",
  );

  try {
    await createAccommodationBlockedPeriodService({
      accommodationId,
      startDate,
      endDate,
      note,
    });

    revalidateCalendarPaths(
      accommodationId,
    );

    return {
      success: true,
      message:
        "Las fechas se bloquearon correctamente.",
      error: null,
    };
  } catch (error) {
    return {
      success: false,
      message: null,
      error: getActionErrorMessage(
        error,
        "No pudimos bloquear las fechas seleccionadas.",
      ),
    };
  }
}

export async function deleteAccommodationBlockedPeriodAction(
  previousState: AccommodationBlockedPeriodActionState,
  formData: FormData,
): Promise<AccommodationBlockedPeriodActionState> {
  void previousState;

  const accommodationId = getString(
    formData,
    "accommodationId",
  );

  const blockedPeriodId = getString(
    formData,
    "blockedPeriodId",
  );

  try {
    await deleteAccommodationBlockedPeriodService(
      blockedPeriodId,
    );

    revalidateCalendarPaths(
      accommodationId,
    );

    return {
      success: true,
      message:
        "El período bloqueado se eliminó correctamente.",
      error: null,
    };
  } catch (error) {
    return {
      success: false,
      message: null,
      error: getActionErrorMessage(
        error,
        "No pudimos eliminar el período bloqueado.",
      ),
    };
  }
}