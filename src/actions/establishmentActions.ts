"use server";

import { redirect } from "next/navigation";
import { createEstablishmentDraft as createEstablishmentDraftService } from "@/services/establishmentService";
import { generateSlug } from "@/utils/generateSlug";
import {
  getFormCheckbox,
  getFormString,
  getFormStringArray,
  getOptionalFormNumber,
} from "@/utils/formData";

export async function createEstablishmentDraft(
  formData: FormData,
) {
  const name = getFormString(formData, "name");
  const cityId = getFormString(
    formData,
    "cityId",
  );
  const categoryId = getFormString(
    formData,
    "categoryId",
  );
  const categorySlug = getFormString(
    formData,
    "categorySlug",
  );

  const shortDescription = getFormString(
    formData,
    "shortDescription",
  );
  const description = getFormString(
    formData,
    "description",
  );
  const address = getFormString(
    formData,
    "address",
  );
  const whatsapp = getFormString(
    formData,
    "whatsapp",
  );

  if (!name || !cityId || !categoryId) {
    redirect(
      "/dashboard/establishments/new?error=Completá el nombre, la ciudad y la categoría.",
    );
  }

  if (name.length < 3) {
    redirect(
      `/dashboard/establishments/new?category=${categoryId}&error=El nombre debe tener al menos 3 caracteres.`,
    );
  }

  if (shortDescription.length > 160) {
    redirect(
      `/dashboard/establishments/new?category=${categoryId}&error=La descripción corta no puede superar los 160 caracteres.`,
    );
  }

  const baseSlug = generateSlug(name);

  if (!baseSlug) {
    redirect(
      `/dashboard/establishments/new?category=${categoryId}&error=No pudimos generar un identificador válido.`,
    );
  }

  const accommodationPricePerNight =
    getOptionalFormNumber(
      formData,
      "pricePerNight",
    );

  const accommodationCapacity =
    getOptionalFormNumber(
      formData,
      "capacity",
    );

  const accommodationBedrooms =
    getOptionalFormNumber(
      formData,
      "bedrooms",
    );

  const accommodationBathrooms =
    getOptionalFormNumber(
      formData,
      "bathrooms",
    );

  const accommodationMinimumNights =
    getOptionalFormNumber(
      formData,
      "minimumNights",
    );

  const accommodationAmenityIds =
    getFormStringArray(
      formData,
      "amenityIds",
    );

  const accommodationDistanceToBeachMeters =
    getOptionalFormNumber(
      formData,
      "distanceToBeachMeters",
    );

  const accommodationHasGarage =
  getFormCheckbox(formData, "hasGarage");

  const accommodationAllowsPets =
    getFormCheckbox(formData, "allowsPets");

  const accommodationIsAvailable =
    getFormCheckbox(formData, "isAvailable");

  if (categorySlug === "accommodations") {
    if (
      accommodationCapacity === null ||
      accommodationCapacity <= 0
    ) {
      redirect(
        `/dashboard/establishments/new?category=${categoryId}&error=Ingresá una capacidad válida.`,
      );
    }

    if (
      accommodationBedrooms === null ||
      accommodationBedrooms < 0
    ) {
      redirect(
        `/dashboard/establishments/new?category=${categoryId}&error=Ingresá una cantidad válida de dormitorios.`,
      );
    }

    if (
      accommodationBathrooms === null ||
      accommodationBathrooms < 0
    ) {
      redirect(
        `/dashboard/establishments/new?category=${categoryId}&error=Ingresá una cantidad válida de baños.`,
      );
    }

    if (
      accommodationMinimumNights === null ||
      !Number.isInteger(
        accommodationMinimumNights,
      ) ||
      accommodationMinimumNights < 1
    ) {
      redirect(
        `/dashboard/establishments/new?category=${categoryId}&error=Ingresá una estadía mínima válida.`,
      );
    }

    if (
      accommodationPricePerNight !== null &&
      accommodationPricePerNight < 0
    ) {
      redirect(
        `/dashboard/establishments/new?category=${categoryId}&error=Ingresá un precio válido.`,
      );
    }
  }

  const slug = `${baseSlug}-${crypto
    .randomUUID()
    .slice(0, 8)}`;
  let establishmentId: string;

  try {
    establishmentId =
      await createEstablishmentDraftService({
        name,
        slug,
        cityId,
        categoryId,
        shortDescription,
        description,
        address,
        whatsapp,
        accommodation: {
          pricePerNight:
            accommodationPricePerNight,
          capacity:
            accommodationCapacity,
          bedrooms:
            accommodationBedrooms,
          bathrooms:
            accommodationBathrooms,
          minimumNights:
            accommodationMinimumNights,
          distanceToBeachMeters:
            accommodationDistanceToBeachMeters,
          hasGarage:
            accommodationHasGarage,
          allowsPets:
            accommodationAllowsPets,
          isAvailable:
            accommodationIsAvailable,
          amenityIds:
            accommodationAmenityIds,
        },
      });
  } catch (error) {
    console.error(
      "Could not create establishment:",
      error,
    );

    redirect(
      `/dashboard/establishments/new?category=${categoryId}&error=No pudimos crear el establecimiento.`,
    );
  }


  redirect(
    `/dashboard/establishments/${establishmentId}?message=El establecimiento fue creado como borrador.`,
  );
}