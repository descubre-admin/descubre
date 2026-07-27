"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/utils/generateSlug";

function getRequiredString(
  formData: FormData,
  fieldName: string,
): string {
  return String(formData.get(fieldName) ?? "").trim();
}

function getOptionalNumber(
  formData: FormData,
  fieldName: string,
): number | null {
  const value = String(
    formData.get(fieldName) ?? "",
  ).trim();

  if (!value) {
    return null;
  }

  const parsedValue = Number(value);

  return Number.isFinite(parsedValue)
    ? parsedValue
    : null;
}

function getStringArray(
  formData: FormData,
  fieldName: string,
): string[] {
  return formData
    .getAll(fieldName)
    .map((value) => String(value).trim())
    .filter(Boolean);
}

export async function createEstablishmentDraft(
  formData: FormData,
) {
  const name = getRequiredString(formData, "name");
  const cityId = getRequiredString(
    formData,
    "cityId",
  );
  const categoryId = getRequiredString(
    formData,
    "categoryId",
  );
  const categorySlug = getRequiredString(
    formData,
    "categorySlug",
  );

  const shortDescription = getRequiredString(
    formData,
    "shortDescription",
  );
  const description = getRequiredString(
    formData,
    "description",
  );
  const address = getRequiredString(
    formData,
    "address",
  );
  const whatsapp = getRequiredString(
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
    getOptionalNumber(
      formData,
      "pricePerNight",
    );

  const accommodationCapacity =
    getOptionalNumber(
      formData,
      "capacity",
    );

  const accommodationBedrooms =
    getOptionalNumber(
      formData,
      "bedrooms",
    );

  const accommodationBathrooms =
    getOptionalNumber(
      formData,
      "bathrooms",
    );

  const accommodationMinimumNights =
    getOptionalNumber(
      formData,
      "minimumNights",
    );

  const accommodationAmenityIds =
    getStringArray(
      formData,
      "amenityIds",
    );

  const accommodationDistanceToBeachMeters =
    getOptionalNumber(
      formData,
      "distanceToBeachMeters",
    );

  const accommodationHasGarage =
    formData.get("hasGarage") === "on";

  const accommodationAllowsPets =
    formData.get("allowsPets") === "on";

  const accommodationIsAvailable =
    formData.get("isAvailable") === "on";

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

  const supabase = await createClient();

  const {
    data: establishmentId,
    error,
  } = await supabase.rpc(
    "create_establishment_draft",
    {
      establishment_name: name,
      establishment_slug: slug,
      establishment_city_id: cityId,
      establishment_category_id: categoryId,
      establishment_short_description:
        shortDescription,
      establishment_description: description,
      establishment_address: address,
      establishment_whatsapp: whatsapp,

      accommodation_price_per_night:
        accommodationPricePerNight,
      accommodation_capacity:
        accommodationCapacity,
      accommodation_bedrooms:
        accommodationBedrooms,
      accommodation_bathrooms:
        accommodationBathrooms,
      accommodation_minimum_nights:
        accommodationMinimumNights,
      accommodation_distance_to_beach_meters:
        accommodationDistanceToBeachMeters,
      accommodation_has_garage:
        accommodationHasGarage,
      accommodation_allows_pets:
        accommodationAllowsPets,
      accommodation_is_available:
        accommodationIsAvailable,
      accommodation_amenity_ids:
        accommodationAmenityIds,
    },
  );

  if (error || !establishmentId) {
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