"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";

import {
  createPromotionService,
  deletePromotionService,
  getPromotion,
  updatePromotionService,
  updatePromotionStatusService,
} from "@/services/promotionService";
import {
  PromotionImageServiceError,
  uploadPromotionImageService,
} from "@/services/promotionImageService";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";
import type {
  CreatePromotionInput,
  PromotionStatus,
  UpdatePromotionInput,
} from "@/types/promotion";

export type PromotionActionState = {
  success: boolean;
  message: string | null;
  error: string | null;
  /** Adónde ir después de guardar. Lo abre el formulario: con redirect() a veces quedaba la pantalla anterior. */
  redirectTo?: string;
};
export type PromotionQuickActionResult = {
  success: boolean;
  message: string;
};


const editablePromotionStatuses: PromotionStatus[] = [
  "draft",
  "scheduled",
  "active",
  "paused",
];

const quickActionStatuses: PromotionStatus[] = ["active", "paused"];
const allowedCurrencies = ["ARS", "USD"];

function getString(formData: FormData, fieldName: string): string {
  return String(formData.get(fieldName) ?? "").trim();
}

function getRequiredString(
  formData: FormData,
  fieldName: string,
  label: string,
  maxLength?: number,
): string {
  const value = getString(formData, fieldName);

  if (!value) {
    throw new Error(`${label} es obligatorio.`);
  }

  if (maxLength && value.length > maxLength) {
    throw new Error(`${label} no puede superar los ${maxLength} caracteres.`);
  }

  return value;
}

function getOptionalString(
  formData: FormData,
  fieldName: string,
  label: string,
  maxLength?: number,
): string | undefined {
  const value = getString(formData, fieldName);

  if (!value) return undefined;

  if (maxLength && value.length > maxLength) {
    throw new Error(`${label} no puede superar los ${maxLength} caracteres.`);
  }

  return value;
}

function getOptionalNumber(
  formData: FormData,
  fieldName: string,
  label: string,
): number | undefined {
  const value = getString(formData, fieldName);

  if (!value) return undefined;

  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    throw new Error(`${label} no es válido.`);
  }

  return parsedValue;
}

function getPromotionStatus(formData: FormData): PromotionStatus {
  const status = getString(formData, "status") as PromotionStatus;

  if (!editablePromotionStatuses.includes(status)) {
    throw new Error("La modalidad de publicación no es válida.");
  }

  return status;
}

function getCurrencyCode(formData: FormData): string {
  const currencyCode = getString(formData, "currencyCode").toUpperCase();

  if (!allowedCurrencies.includes(currencyCode)) {
    throw new Error("Seleccioná una moneda válida.");
  }

  return currencyCode;
}

function getOptionalIsoDate(
  formData: FormData,
  fieldName: string,
  label: string,
): string | undefined {
  const value = getString(formData, fieldName);

  if (!value) return undefined;

  // datetime-local does not include a timezone. Descubre currently operates
  // in Argentina, so the entered wall-clock time is interpreted as UTC-03:00.
  const argentinaDate = new Date(`${value}:00-03:00`);

  if (Number.isNaN(argentinaDate.getTime())) {
    throw new Error(`${label} no es válida.`);
  }

  return argentinaDate.toISOString();
}

function validatePromotionDates(
  status: PromotionStatus,
  startsAt: string | undefined,
  endsAt: string | undefined,
): void {
  const now = Date.now();
  const startsAtTime = startsAt ? new Date(startsAt).getTime() : null;
  const endsAtTime = endsAt ? new Date(endsAt).getTime() : null;

  if (status === "scheduled" && startsAtTime === null) {
    throw new Error("Elegí cuándo querés publicar la promoción.");
  }

  if (status === "scheduled" && startsAtTime !== null && startsAtTime <= now) {
    throw new Error("La fecha programada debe ser posterior al momento actual.");
  }

  if (status === "active" && startsAtTime !== null && startsAtTime > now) {
    throw new Error("Para publicar ahora, la fecha de inicio no puede ser futura.");
  }

  if (status === "active" && endsAtTime !== null && endsAtTime <= now) {
    throw new Error("Para publicar, la fecha de finalización debe ser futura.");
  }

  if (
    startsAtTime !== null &&
    endsAtTime !== null &&
    endsAtTime <= startsAtTime
  ) {
    throw new Error("La finalización debe ser posterior al inicio.");
  }
}

function validatePrices(
  originalPrice: number | undefined,
  promotionalPrice: number | undefined,
): number | undefined {
  if (
    originalPrice !== undefined &&
    promotionalPrice !== undefined &&
    promotionalPrice > originalPrice
  ) {
    throw new Error("El precio promocional debe ser menor o igual al precio habitual.");
  }

  if (
    originalPrice === undefined ||
    promotionalPrice === undefined ||
    originalPrice === 0
  ) {
    return undefined;
  }

  return Math.round(((originalPrice - promotionalPrice) / originalPrice) * 10000) / 100;
}

function slugify(value: string): string {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return base || "promocion";
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    if (error.message.includes("promotions_establishment_slug_unique")) {
      return "Ya existe una promoción con ese identificador. Volvé a intentarlo.";
    }

    if (!error.message.startsWith("Could not")) {
      return error.message;
    }
  }

  console.error(fallback, error);
  return fallback;
}

function revalidatePromotionPaths(establishmentId: string): void {
  revalidatePath(`/dashboard/establishments/${establishmentId}`);
  revalidatePath("/dashboard");
  revalidatePath("/");
  updateTag("public-content");
}

/** Cartas marcadas en el formulario. Sin valor si el formulario no las ofreció. */
async function getMenuIds(formData: FormData, establishmentId: string): Promise<string[] | undefined> {
  if (formData.get("menuSelection") !== "1") return undefined;
  const selected = new Set(formData.getAll("menuIds").map(String));
  if (!selected.size) return [];
  return (await findBusinessMenus(establishmentId)).map(({ id }) => id).filter((id) => selected.has(id));
}

async function buildPromotionPayload(formData: FormData, establishmentId: string) {
  const status = getPromotionStatus(formData);
  const submittedStartsAt = getOptionalIsoDate(
    formData,
    "startsAt",
    "La fecha de inicio",
  );
  const startsAt =
    status === "scheduled" ? submittedStartsAt : undefined;
  const endsAt = getOptionalIsoDate(formData, "endsAt", "La fecha de finalización");
  const originalPrice = getOptionalNumber(formData, "originalPrice", "El precio habitual");
  const promotionalPrice = getOptionalNumber(
    formData,
    "promotionalPrice",
    "El precio promocional",
  );

  validatePromotionDates(status, startsAt, endsAt);
  const discountPercentage = validatePrices(originalPrice, promotionalPrice);
  let menuIds = await getMenuIds(formData, establishmentId);
  if (!promotionalPrice) {
    if (menuIds?.length) throw new Error("Para mostrar la promoción en el menú QR, completá el precio promocional.");
    menuIds = [];
  }

  return {
    title: getRequiredString(formData, "title", "El título", 120),
    shortDescription: getOptionalString(
      formData,
      "shortDescription",
      "El resumen",
      240,
    ),
    description: getOptionalString(formData, "description", "Los detalles", 3000),
    termsAndConditions: getOptionalString(
      formData,
      "termsAndConditions",
      "Las condiciones",
      2000,
    ),
    originalPrice,
    promotionalPrice,
    currencyCode: getCurrencyCode(formData),
    discountPercentage,
    startsAt,
    endsAt,
    status,
    isFeatured: formData.get("isFeatured") === "true",
    menuIds,
  };
}

export async function createPromotionAction(
  previousState: PromotionActionState,
  formData: FormData,
): Promise<PromotionActionState> {
  void previousState;

  const establishmentId = getString(
    formData,
    "establishmentId",
  );

  let createdPromotionId: string | null = null;
  let imageUploadWarning: string | null = null;

  try {
    if (!establishmentId) {
      throw new Error(
        "No se pudo identificar el establecimiento.",
      );
    }

    const payload =
      await buildPromotionPayload(formData, establishmentId);

    const input: CreatePromotionInput = {
      establishmentId,
      ...payload,
      slug: `${slugify(payload.title)}-${randomUUID().slice(0, 8)}`,
    };

    const promotion =
      await createPromotionService(input);

    createdPromotionId = promotion.id;

    const image = formData.get("image");

    if (
      image instanceof File &&
      image.size > 0
    ) {
      try {
        await uploadPromotionImageService({
          promotionId: promotion.id,
          establishmentId,
          image,
          altText: promotion.title,
        });
      } catch (error) {
        console.error(
          "Promotion created, but its image could not be uploaded:",
          error,
        );

        imageUploadWarning =
          error instanceof PromotionImageServiceError
            ? error.message
            : "No pudimos subir la imagen seleccionada.";
      }
    }

    revalidatePromotionPaths(
      establishmentId,
    );
  } catch (error) {
    return {
      success: false,
      message: null,
      error: getErrorMessage(
        error,
        "No pudimos crear la promoción.",
      ),
    };
  }

  if (
    imageUploadWarning &&
    createdPromotionId
  ) {
    return { success: true, message: null, error: null, redirectTo: `/dashboard/establishments/${establishmentId}/promotions/${createdPromotionId}/edit?error=${encodeURIComponent(
        `La promoción fue creada correctamente, pero ${imageUploadWarning.toLowerCase()} Podés intentarlo nuevamente desde esta pantalla.`,
      )}` };
  }

  return { success: true, message: null, error: null, redirectTo: `/dashboard/establishments/${establishmentId}?message=${encodeURIComponent(
      "Promoción creada correctamente",
    )}` };
}

export async function updatePromotionAction(
  previousState: PromotionActionState,
  formData: FormData,
): Promise<PromotionActionState> {
  void previousState;
  const promotionId = getString(formData, "promotionId");
  let redirectEstablishmentId = getString(formData, "establishmentId");

  try {
    if (!promotionId) {
      throw new Error("No se pudo identificar la promoción.");
    }

    const existingPromotion =
      await getPromotion(promotionId);

    if (!existingPromotion) {
      throw new Error(
        "No se encontró la promoción o no tenés permiso para modificarla.",
      );
    }

    redirectEstablishmentId =
      existingPromotion.establishmentId;

    const expectedUpdatedAt = getRequiredString(
      formData,
      "expectedUpdatedAt",
      "La versión de la promoción",
    );

    const payload = await buildPromotionPayload(formData, existingPromotion.establishmentId);

    const input: UpdatePromotionInput = {
      id: promotionId,
      expectedUpdatedAt,
      ...payload,
      slug: existingPromotion.slug,
    };

    await updatePromotionService(input);
    revalidatePromotionPaths(
      existingPromotion.establishmentId,
    );
  } catch (error) {
    return {
      success: false,
      message: null,
      error: getErrorMessage(error, "No pudimos guardar los cambios."),
    };
  }

  return { success: true, message: null, error: null, redirectTo: `/dashboard/establishments/${redirectEstablishmentId}?message=${encodeURIComponent(
      "Promoción actualizada correctamente",
    )}` };
}

export async function deletePromotionAction(
  promotionId: string,
): Promise<PromotionQuickActionResult> {
  try {
    const promotion = await getPromotion(
      promotionId,
    );

    if (!promotion) {
      throw new Error(
        "La promoción ya fue eliminada o no tenés permiso para eliminarla.",
      );
    }

    await deletePromotionService(
      promotionId,
    );

    revalidatePromotionPaths(
      promotion.establishmentId,
    );

    return {
      success: true,
      message: "La promoción se eliminó correctamente.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(
        error,
        "No se pudo eliminar la promoción. Intentá nuevamente.",
      ),
    };
  }
}

export async function setPromotionStatusAction(
  promotionId: string,
  status: PromotionStatus,
  expectedUpdatedAt?: string,
): Promise<PromotionQuickActionResult> {
  try {
    if (!quickActionStatuses.includes(status)) {
      throw new Error(
        "Ese cambio de estado no está permitido desde esta acción.",
      );
    }

    const existingPromotion =
      await getPromotion(promotionId);

    if (!existingPromotion) {
      throw new Error(
        "No se encontró la promoción o no tenés permiso para modificarla.",
      );
    }

    if (
      status === "active" &&
      existingPromotion.endsAt &&
      new Date(existingPromotion.endsAt).getTime() <= Date.now()
    ) {
      throw new Error(
        "Actualizá la fecha de finalización antes de publicar esta promoción.",
      );
    }

    await updatePromotionStatusService(
      promotionId,
      status,
      expectedUpdatedAt ??
        existingPromotion.updatedAt,
    );

    revalidatePromotionPaths(
      existingPromotion.establishmentId,
    );

    return {
      success: true,
      message:
        status === "active"
          ? "La promoción ya está publicada."
          : "La promoción quedó pausada.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(
        error,
        "No se pudo actualizar la promoción. Intentá nuevamente.",
      ),
    };
  }
}