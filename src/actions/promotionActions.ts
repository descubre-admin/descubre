"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createPromotionService,
  deletePromotionService,
  updatePromotionService,
  updatePromotionStatusService,
} from "@/services/promotionService";

import type {
  CreatePromotionInput,
  PromotionStatus,
  UpdatePromotionInput,
} from "@/types/promotion";

function getRequiredString(
  formData: FormData,
  fieldName: string,
): string {
  const value = formData.get(fieldName);

  if (
    typeof value !== "string" ||
    value.trim().length === 0
  ) {
    throw new Error(
      `El campo "${fieldName}" es obligatorio.`,
    );
  }

  return value.trim();
}

function getOptionalString(
  formData: FormData,
  fieldName: string,
): string | undefined {
  const value = formData.get(fieldName);

  if (typeof value !== "string") {
    return undefined;
  }

  const trimmedValue = value.trim();

  return trimmedValue.length > 0
    ? trimmedValue
    : undefined;
}

function getOptionalNumber(
  formData: FormData,
  fieldName: string,
): number | undefined {
  const value = getOptionalString(
    formData,
    fieldName,
  );

  if (value === undefined) {
    return undefined;
  }

  const parsedValue = Number(value);

  if (
    !Number.isFinite(parsedValue) ||
    parsedValue < 0
  ) {
    throw new Error(
      "El precio promocional no es válido.",
    );
  }

  return parsedValue;
}

function getOptionalIsoDate(
  formData: FormData,
  fieldName: string,
): string | undefined {
  const value = getOptionalString(
    formData,
    fieldName,
  );

  if (value === undefined) {
    return undefined;
  }

  const argentinaDate = new Date(
    `${value}:00-03:00`,
  );

  if (Number.isNaN(argentinaDate.getTime())) {
    throw new Error(
      `La fecha "${fieldName}" no es válida.`,
    );
  }

  return argentinaDate.toISOString();
}

export async function createPromotionAction(
  formData: FormData,
) {
  const establishmentId = getRequiredString(
    formData,
    "establishmentId",
  );

  const startsAt = getOptionalIsoDate(
    formData,
    "startsAt",
  );

  const endsAt = getOptionalIsoDate(
    formData,
    "endsAt",
  );

  if (
    startsAt &&
    endsAt &&
    new Date(endsAt).getTime() <=
      new Date(startsAt).getTime()
  ) {
    throw new Error(
      "La fecha de finalización debe ser posterior a la fecha de inicio.",
    );
  }

  const input: CreatePromotionInput = {
    establishmentId,
    title: getRequiredString(formData, "title"),
    slug: getRequiredString(formData, "slug"),
    shortDescription: getOptionalString(
      formData,
      "shortDescription",
    ),
    description: getOptionalString(
      formData,
      "description",
    ),
    promotionalPrice: getOptionalNumber(
      formData,
      "promotionalPrice",
    ),
    currencyCode: getRequiredString(
      formData,
      "currencyCode",
    ),
    startsAt,
    endsAt,
    status: getRequiredString(
      formData,
      "status",
    ) as PromotionStatus,
    isFeatured:
      formData.get("isFeatured") === "true",
  };

  await createPromotionService(input);

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  redirect(
    `/dashboard/establishments/${establishmentId}?message=${encodeURIComponent(
      "Promoción creada correctamente",
    )}`,
  );
}

export async function updatePromotionAction(
  formData: FormData,
) {
  const promotionId = getRequiredString(
    formData,
    "promotionId",
  );

  const establishmentId = getRequiredString(
    formData,
    "establishmentId",
  );

  const startsAt = getOptionalIsoDate(
    formData,
    "startsAt",
  );

  const endsAt = getOptionalIsoDate(
    formData,
    "endsAt",
  );

  if (
    startsAt &&
    endsAt &&
    new Date(endsAt).getTime() <=
      new Date(startsAt).getTime()
  ) {
    throw new Error(
      "La fecha de finalización debe ser posterior a la fecha de inicio.",
    );
  }

  const input: UpdatePromotionInput = {
    id: promotionId,
    title: getRequiredString(formData, "title"),
    slug: getRequiredString(formData, "slug"),
    shortDescription: getOptionalString(
      formData,
      "shortDescription",
    ),
    description: getOptionalString(
      formData,
      "description",
    ),
    promotionalPrice: getOptionalNumber(
      formData,
      "promotionalPrice",
    ),
    currencyCode: getRequiredString(
      formData,
      "currencyCode",
    ),
    startsAt,
    endsAt,
    status: getRequiredString(
      formData,
      "status",
    ) as PromotionStatus,
    isFeatured:
      formData.get("isFeatured") === "true",
  };

  await updatePromotionService(input);

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  redirect(
    `/dashboard/establishments/${establishmentId}?message=${encodeURIComponent(
      "Promoción actualizada correctamente",
    )}`,
  );
}

export async function deletePromotionAction(
  promotionId: string,
  establishmentId: string,
) {
  await deletePromotionService(promotionId);

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );
}

export async function setPromotionStatusAction(
  promotionId: string,
  establishmentId: string,
  status: PromotionStatus,
) {
  const promotion =
    await updatePromotionStatusService(
      promotionId,
      status,
    );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  return promotion;
}