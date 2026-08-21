"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import {
  EstablishmentPublicationError,
  setEstablishmentPublicationStatusService,
} from "@/services/establishmentPublicationService";
import { getFormString } from "@/utils/formData";

type PublicationStatus =
  | "draft"
  | "published";

function getEstablishmentUrl(
  establishmentId: string,
  parameters?: {
    error?: string;
    message?: string;
  },
): string {
  const baseUrl =
    `/dashboard/establishments/${establishmentId}`;

  const searchParams =
    new URLSearchParams();

  if (parameters?.error) {
    searchParams.set(
      "error",
      parameters.error,
    );
  }

  if (parameters?.message) {
    searchParams.set(
      "message",
      parameters.message,
    );
  }

  const query =
    searchParams.toString();

  return query
    ? `${baseUrl}?${query}`
    : baseUrl;
}

function isPublicationStatus(
  value: string,
): value is PublicationStatus {
  return (
    value === "draft" ||
    value === "published"
  );
}

export async function setEstablishmentPublicationStatusAction(
  formData: FormData,
): Promise<void> {
  const establishmentId =
    getFormString(
      formData,
      "establishmentId",
    );

  const targetStatus =
    getFormString(
      formData,
      "targetStatus",
    );

  if (!establishmentId) {
    redirect(
      "/dashboard?error=No pudimos identificar el establecimiento.",
    );
  }

  if (!isPublicationStatus(targetStatus)) {
    redirect(
      getEstablishmentUrl(
        establishmentId,
        {
          error:
            "El estado seleccionado no es válido.",
        },
      ),
    );
  }

  try {
    await setEstablishmentPublicationStatusService(
      establishmentId,
      targetStatus,
    );
  } catch (error) {
    if (
      error instanceof
      EstablishmentPublicationError
    ) {
      redirect(
        getEstablishmentUrl(
          establishmentId,
          {
            error: error.message,
          },
        ),
      );
    }

    console.error(
      "Unexpected establishment publication error:",
      error,
    );

    redirect(
      getEstablishmentUrl(
        establishmentId,
        {
          error:
            "Ocurrió un error inesperado al actualizar la publicación.",
        },
      ),
    );
  }

  revalidatePath("/dashboard");

  revalidatePath(
    "/dashboard/establishments",
  );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  /*
   * Revalida las páginas públicas porque publicar
   * o despublicar modifica el contenido visible.
   */
  revalidatePath("/", "layout");
  updateTag("public-content");

  const successMessage =
    targetStatus === "published"
      ? "El establecimiento se publicó correctamente."
      : "El establecimiento se despublicó correctamente.";

  redirect(
    getEstablishmentUrl(
      establishmentId,
      {
        message: successMessage,
      },
    ),
  );
}