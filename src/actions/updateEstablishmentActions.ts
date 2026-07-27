"use server";

import { redirect } from "next/navigation";
import { updateEstablishmentDraft as updateEstablishmentDraftService } from "@/services/establishmentService";
import {
  getFormCheckbox,
  getFormString,
  getFormStringArray,
  getOptionalFormNumber,
} from "@/utils/formData";

export async function updateEstablishmentDraft(
  formData: FormData,
) {
  const establishmentId = getFormString(
    formData,
    "establishmentId",
  );

  const name = getFormString(formData, "name");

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

  const categorySlug = getFormString(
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

  const pricePerNight = getOptionalFormNumber(
    formData,
    "pricePerNight",
  );

  const capacity = getOptionalFormNumber(
    formData,
    "capacity",
  );

  const bedrooms = getOptionalFormNumber(
    formData,
    "bedrooms",
  );

  const bathrooms = getOptionalFormNumber(
    formData,
    "bathrooms",
  );

  const minimumNights = getOptionalFormNumber(
    formData,
    "minimumNights",
  );

  const amenityIds = getFormStringArray(
    formData,
    "amenityIds",
  );

  const distanceToBeachMeters =
    getOptionalFormNumber(
      formData,
      "distanceToBeachMeters",
    );

  const hasGarage =
    getFormCheckbox(formData, "hasGarage");

  const allowsPets =
    getFormCheckbox(formData, "allowsPets");

  const isAvailable =
    getFormCheckbox(formData, "isAvailable");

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
  try {
    await updateEstablishmentDraftService({
      establishmentId,
      name,
      shortDescription,
      description,
      address,
      whatsapp,
      accommodation: {
        pricePerNight,
        capacity,
        bedrooms,
        bathrooms,
        minimumNights,
        distanceToBeachMeters,
        hasGarage,
        allowsPets,
        isAvailable,
        amenityIds,
      },
    });
  } catch (error) {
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