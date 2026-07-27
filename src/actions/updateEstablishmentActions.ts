"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

function getString(
  formData: FormData,
  fieldName: string,
): string {
  return String(formData.get(fieldName) ?? "").trim();
}

function getOptionalNumber(
  formData: FormData,
  fieldName: string,
): number | null {
  const value = getString(formData, fieldName);

  if (!value) {
    return null;
  }

  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return null;
  }

  return parsedValue;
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

export async function updateEstablishmentDraft(
  formData: FormData,
) {
  const establishmentId = getString(
    formData,
    "establishmentId",
  );

  const name = getString(formData, "name");

  const shortDescription = getString(
    formData,
    "shortDescription",
  );

  const description = getString(
    formData,
    "description",
  );

  const address = getString(
    formData,
    "address",
  );

  const whatsapp = getString(
    formData,
    "whatsapp",
  );

  const categorySlug = getString(
    formData,
    "categorySlug",
  );

  if (!establishmentId) {
    redirect("/dashboard");
  }

  const editUrl =
    `/dashboard/establishments/${establishmentId}/edit`;

  if (name.length < 3) {
    redirect(
      `${editUrl}?error=El nombre debe tener al menos 3 caracteres.`,
    );
  }

  if (shortDescription.length > 160) {
    redirect(
      `${editUrl}?error=La descripción corta no puede superar los 160 caracteres.`,
    );
  }

  const pricePerNight = getOptionalNumber(
    formData,
    "pricePerNight",
  );

  const capacity = getOptionalNumber(
    formData,
    "capacity",
  );

  const bedrooms = getOptionalNumber(
    formData,
    "bedrooms",
  );

  const bathrooms = getOptionalNumber(
    formData,
    "bathrooms",
  );

  const minimumNights = getOptionalNumber(
    formData,
    "minimumNights",
  );

  const amenityIds = getStringArray(
    formData,
    "amenityIds",
  );

  const distanceToBeachMeters =
    getOptionalNumber(
      formData,
      "distanceToBeachMeters",
    );

  const hasGarage =
    formData.get("hasGarage") === "on";

  const allowsPets =
    formData.get("allowsPets") === "on";

  const isAvailable =
    formData.get("isAvailable") === "on";

  if (categorySlug === "accommodations") {
    if (capacity === null || capacity <= 0) {
      redirect(
        `${editUrl}?error=Ingresá una capacidad válida.`,
      );
    }

    if (bedrooms === null || bedrooms < 0) {
      redirect(
        `${editUrl}?error=Ingresá una cantidad válida de dormitorios.`,
      );
    }

    if (bathrooms === null || bathrooms < 0) {
      redirect(
        `${editUrl}?error=Ingresá una cantidad válida de baños.`,
      );
    }

    if (
      minimumNights === null ||
      !Number.isInteger(minimumNights) ||
      minimumNights < 1
    ) {
      redirect(
        `${editUrl}?error=Ingresá una estadía mínima válida.`,
      );
    }

    if (
      pricePerNight !== null &&
      pricePerNight < 0
    ) {
      redirect(
        `${editUrl}?error=Ingresá un precio válido.`,
      );
    }

    if (
      distanceToBeachMeters !== null &&
      distanceToBeachMeters < 0
    ) {
      redirect(
        `${editUrl}?error=Ingresá una distancia válida.`,
      );
    }
  }

  const supabase = await createClient();

  const { error } = await supabase.rpc(
    "update_establishment_draft",
    {
      target_establishment_id:
        establishmentId,

      establishment_name:
        name,

      establishment_short_description:
        shortDescription,

      establishment_description:
        description,

      establishment_address:
        address,

      establishment_whatsapp:
        whatsapp,

      accommodation_price_per_night:
        pricePerNight,

      accommodation_capacity:
        capacity,

      accommodation_bedrooms:
        bedrooms,

      accommodation_bathrooms:
        bathrooms,

      accommodation_minimum_nights:
        minimumNights,

      accommodation_distance_to_beach_meters:
        distanceToBeachMeters,

      accommodation_has_garage:
        hasGarage,

      accommodation_allows_pets:
        allowsPets,

      accommodation_is_available:
        isAvailable,

      accommodation_amenity_ids:
        amenityIds,
    },
  );

  if (error) {
    console.error(
      "Could not update establishment:",
      error,
    );

    redirect(
      `${editUrl}?error=No pudimos guardar los cambios.`,
    );
  }

  redirect(
    `/dashboard/establishments/${establishmentId}?message=Los cambios se guardaron correctamente.`,
  );
}