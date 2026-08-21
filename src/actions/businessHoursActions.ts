"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import {
  BusinessHoursServiceError,
  saveBusinessHours,
} from "@/services/businessHoursService";
import type { SaveBusinessHourPeriodInput } from "@/types/businessHours";
import { getFormString } from "@/utils/formData";

export type BusinessHoursActionState = {
  success: boolean;
  message: string | null;
  error: string | null;
};

export async function saveBusinessHoursAction(
  _previousState: BusinessHoursActionState,
  formData: FormData,
): Promise<BusinessHoursActionState> {
  const establishmentId = getFormString(
    formData,
    "establishmentId",
  );

  if (!establishmentId) {
    return {
      success: false,
      message: null,
      error:
        "No pudimos identificar el negocio.",
    };
  }

  const periods: SaveBusinessHourPeriodInput[] =
    [];

  for (
    let day = 0;
    day <= 6;
    day += 1
  ) {
    const isOpen24Hours =
      formData.get(
        `day_${day}_open_24_hours`,
      ) === "on";

    if (isOpen24Hours) {
      periods.push({
        dayOfWeek: day,
        opensAt: "00:00",
        closesAt: "00:00",
      });

      continue;
    }

    for (
      let slot = 1;
      slot <= 2;
      slot += 1
    ) {
      const opensAt =
        getFormString(
          formData,
          `day_${day}_opens_${slot}`,
        );

      const closesAt =
        getFormString(
          formData,
          `day_${day}_closes_${slot}`,
        );

      if (!opensAt && !closesAt) {
        continue;
      }

      if (!opensAt || !closesAt) {
        return {
          success: false,
          message: null,
          error:
            "Cada intervalo debe tener hora de apertura y cierre.",
        };
      }

      periods.push({
        dayOfWeek: day,
        opensAt,
        closesAt,
      });
    }
  }

  try {
    await saveBusinessHours(
      establishmentId,
      periods,
    );

    revalidatePath(
      `/dashboard/establishments/${establishmentId}`,
    );

    revalidatePath(
      `/dashboard/establishments/${establishmentId}/hours`,
    );

    revalidatePath("/businesses");
    updateTag("public-content");
  } catch (error) {
    if (
      error instanceof
      BusinessHoursServiceError
    ) {
      return {
        success: false,
        message: null,
        error: error.message,
      };
    }

    console.error(
      "Could not save business hours:",
      error,
    );

    return {
      success: false,
      message: null,
      error:
        "No pudimos guardar los horarios.",
    };
  }

  redirect(
    `/dashboard/establishments/${establishmentId}?message=${encodeURIComponent(
      "Los horarios se guardaron correctamente.",
    )}`,
  );
}