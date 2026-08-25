"use server";

import { redirect } from "next/navigation";

import { isEstablishmentCategoryEnabledInBeta } from "@/constants/betaFeatures";
import { createClient } from "@/lib/supabase/server";
import { createEstablishmentDraft as createEstablishmentDraftService } from "@/services/establishmentService";
import { validateRubricSelection } from "@/services/rubricService";
import { generateSlug } from "@/utils/generateSlug";
import {
  getFormCheckbox,
  getFormString,
  getFormStringArray,
  getOptionalFormNumber,
} from "@/utils/formData";

const ACCOMMODATION_CATEGORY_SLUG =
  "accommodations";

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 120;
const MAX_SHORT_DESCRIPTION_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 5_000;
const MAX_ADDRESS_LENGTH = 250;
const MIN_WHATSAPP_DIGITS = 8;
const MAX_WHATSAPP_DIGITS = 15;
const MAX_INSTAGRAM_URL_LENGTH = 500;

type CategoryRow = {
  id: string;
  slug: string;
};

type IdRow = {
  id: string;
};

export type CreateEstablishmentState = {
  error: string | null;
};

export async function createEstablishmentDraft(
  _previousState: CreateEstablishmentState,
  formData: FormData,
): Promise<CreateEstablishmentState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const name = getFormString(
    formData,
    "name",
  );

  const cityId = getFormString(
    formData,
    "cityId",
  );

  const categoryId = getFormString(
    formData,
    "categoryId",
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

  const rawWhatsapp = getFormString(
    formData,
    "whatsapp",
  );

  const rawInstagramUrl = getFormString(
    formData,
    "instagramUrl",
  );

  if (!name || !cityId || !categoryId) {
    return {
      error:
        "Completá el nombre, la ciudad y la categoría.",
    };
  }

  if (
    name.length < MIN_NAME_LENGTH ||
    name.length > MAX_NAME_LENGTH
  ) {
    return {
      error: `El nombre debe tener entre ${MIN_NAME_LENGTH} y ${MAX_NAME_LENGTH} caracteres.`,
    };
  }

  if (
    shortDescription.length >
    MAX_SHORT_DESCRIPTION_LENGTH
  ) {
    return {
      error: `La descripción corta no puede superar los ${MAX_SHORT_DESCRIPTION_LENGTH} caracteres.`,
    };
  }

  if (
    description.length >
    MAX_DESCRIPTION_LENGTH
  ) {
    return {
      error: `La descripción completa no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`,
    };
  }

  if (address.length > MAX_ADDRESS_LENGTH) {
    return {
      error: `La dirección no puede superar los ${MAX_ADDRESS_LENGTH} caracteres.`,
    };
  }

  const whatsapp =
    normalizeWhatsapp(rawWhatsapp);

  if (
    rawWhatsapp &&
    !isValidWhatsapp(whatsapp)
  ) {
    return {
      error:
        "Ingresá un número de WhatsApp válido con código de país.",
    };
  }

  if (
    rawInstagramUrl.length >
    MAX_INSTAGRAM_URL_LENGTH
  ) {
    return {
      error:
        "El enlace de Instagram es demasiado largo.",
    };
  }

  const instagramUrl =
    normalizeInstagramUrl(
      rawInstagramUrl,
    );

  if (
    rawInstagramUrl &&
    !instagramUrl
  ) {
    return {
      error:
        "Ingresá un usuario o enlace de Instagram válido.",
    };
  }

  const [
    categoryResult,
    cityResult,
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug")
      .eq("id", categoryId)
      .eq("is_active", true)
      .maybeSingle<CategoryRow>(),

    supabase
      .from("cities")
      .select("id")
      .eq("id", cityId)
      .eq("is_active", true)
      .maybeSingle<IdRow>(),
  ]);

  if (
    categoryResult.error ||
    !categoryResult.data
  ) {
    console.error(
      "Could not validate category:",
      categoryResult.error,
    );

    return {
      error:
        "La categoría seleccionada no es válida.",
    };
  }

  if (
    cityResult.error ||
    !cityResult.data
  ) {
    console.error(
      "Could not validate city:",
      cityResult.error,
    );

    return {
      error:
        "La ciudad seleccionada no es válida.",
    };
  }

  const categorySlug =
    categoryResult.data.slug;

  if (
    !isEstablishmentCategoryEnabledInBeta(
      categorySlug,
    )
  ) {
    return {
      error:
        "Esta categoría todavía no está disponible en la versión beta.",
    };
  }

  const baseSlug = generateSlug(name);

  if (!baseSlug) {
    return {
      error:
        "No pudimos generar un identificador válido.",
    };
  }

  const pricePerNight =
    getOptionalFormNumber(
      formData,
      "pricePerNight",
    );

  const capacity =
    getOptionalFormNumber(
      formData,
      "capacity",
    );

  const bedrooms =
    getOptionalFormNumber(
      formData,
      "bedrooms",
    );

  const bathrooms =
    getOptionalFormNumber(
      formData,
      "bathrooms",
    );

  const minimumNights =
    getOptionalFormNumber(
      formData,
      "minimumNights",
    );

  const distanceToBeachMeters =
    getOptionalFormNumber(
      formData,
      "distanceToBeachMeters",
    );

  const latitude =
    getOptionalFormNumber(
      formData,
      "latitude",
    );

  const longitude =
    getOptionalFormNumber(
      formData,
      "longitude",
    );

  const hasOnlyOneCoordinate =
    (latitude === null) !==
    (longitude === null);

  if (hasOnlyOneCoordinate) {
    return {
      error:
        "Marcá la ubicación completa del establecimiento en el mapa.",
    };
  }

  if (
    latitude !== null &&
    (latitude < -90 || latitude > 90)
  ) {
    return {
      error:
        "La latitud seleccionada no es válida.",
    };
  }

  if (
    longitude !== null &&
    (longitude < -180 || longitude > 180)
  ) {
    return {
      error:
        "La longitud seleccionada no es válida.",
    };
  }

  const submittedRubricIds =
    getFormStringArray(formData, "rubricIds");

  let rubricIds: string[];
  try {
    rubricIds = await validateRubricSelection(
      supabase,
      categorySlug,
      submittedRubricIds,
    );
  } catch (rubricError) {
    console.error("Could not validate rubrics:", rubricError);
    return { error: "Elegí entre 1 y 5 rubros válidos para tu publicación." };
  }

  const submittedAmenityIds =
    getFormStringArray(
      formData,
      "amenityIds",
    );

  const hasGarage =
    getFormCheckbox(
      formData,
      "hasGarage",
    );

  const allowsPets =
    getFormCheckbox(
      formData,
      "allowsPets",
    );

  const isAvailable =
    getFormCheckbox(
      formData,
      "isAvailable",
    );

  let amenityIds: string[] = [];

  if (
    categorySlug ===
    ACCOMMODATION_CATEGORY_SLUG
  ) {
    if (
      capacity === null ||
      !Number.isInteger(capacity) ||
      capacity < 1
    ) {
      return {
        error:
          "Ingresá una capacidad válida en números enteros.",
      };
    }

    if (
      bedrooms === null ||
      !Number.isInteger(bedrooms) ||
      bedrooms < 0
    ) {
      return {
        error:
          "Ingresá una cantidad válida de dormitorios.",
      };
    }

    if (
      bathrooms === null ||
      !Number.isInteger(bathrooms) ||
      bathrooms < 0
    ) {
      return {
        error:
          "Ingresá una cantidad válida de baños.",
      };
    }

    if (
      minimumNights === null ||
      !Number.isInteger(minimumNights) ||
      minimumNights < 1
    ) {
      return {
        error:
          "Ingresá una estadía mínima válida.",
      };
    }

    if (
      pricePerNight !== null &&
      pricePerNight < 0
    ) {
      return {
        error:
          "Ingresá un precio válido.",
      };
    }

    if (
      distanceToBeachMeters !== null &&
      (!Number.isInteger(
        distanceToBeachMeters,
      ) ||
        distanceToBeachMeters < 0)
    ) {
      return {
        error:
          "Ingresá una distancia válida en metros enteros.",
      };
    }
try {
      amenityIds =
        await getValidAmenityIds(
          supabase,
          submittedAmenityIds,
        );
    } catch (error) {
      console.error(
        "Could not validate amenities:",
        error,
      );

      return {
        error:
          "No pudimos validar las comodidades seleccionadas.",
      };
    }
  }

  const slug = `${baseSlug}-${crypto
    .randomUUID()
    .slice(0, 8)}`;

  let establishmentId: string;

  try {
    establishmentId =
      await createEstablishmentDraftService(
        user.id,
        {
        name,
        slug,
        cityId,
        categoryId,
        shortDescription,
        description,
        address,
        whatsapp,
        instagramUrl,
        rubricIds,
        latitude,
        longitude,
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
      "Could not create establishment:",
      error,
    );

    const errorCode =
      error instanceof Error
        ? error.message
        : "";

    const planErrorMessages: Record<
      string,
      string
    > = {
      ACCOUNT_NOT_ACTIVE:
        "Tu cuenta todavía debe ser aprobada antes de crear publicaciones.",
      PLAN_REQUIRED:
        "Necesitás elegir un plan para comenzar a publicar.",
      PLAN_CATEGORY_NOT_ALLOWED:
        "Tu plan no permite crear este tipo de publicación.",
      PLAN_LIMIT_REACHED:
        "Alcanzaste el límite de publicaciones de tu plan.",
      PLAN_CATEGORY_NOT_AVAILABLE:
        "La categoría de tu plan todavía no está disponible.",
      PLAN_CREATION_NOT_ALLOWED:
        "Tu plan actual no permite crear esta publicación.",
      INVALID_ESTABLISHMENT_CATEGORY:
        "La categoría seleccionada no es válida.",
    };

    return {
      error:
        planErrorMessages[errorCode] ??
        "No pudimos crear el establecimiento.",
    };
  }

  if (categorySlug === "services") {
    const lines = (name: string) => getFormString(formData, name).split("\n").map((v) => v.trim()).filter(Boolean).slice(0, 20);
    const yearsExperience = getOptionalFormNumber(formData, "yearsExperience");
    const { error: serviceDetailsError } = await supabase.from("service_details").upsert({
      establishment_id: establishmentId,
      coverage_area: getFormString(formData, "coverageArea") || null,
      service_mode: getFormString(formData, "serviceMode") || "at_home",
      price_label: getFormString(formData, "priceLabel") || null,
      years_experience: yearsExperience !== null && Number.isInteger(yearsExperience) ? yearsExperience : null,
      specialties: lines("specialties"),
      features: lines("serviceFeatures"),
      emergency_service: getFormCheckbox(formData, "emergencyService"),
      available_today: getFormCheckbox(formData, "availableToday"),
      updated_at: new Date().toISOString(),
    });
    if (serviceDetailsError) {
      console.error("Could not save service details:", serviceDetailsError);
      redirect(
        `/dashboard/establishments/${establishmentId}/edit?error=${encodeURIComponent(
          "El servicio fue creado como borrador, pero no pudimos guardar sus detalles específicos. Revisalos y guardá nuevamente.",
        )}`,
      );
    }
  }

  redirect(
    `/dashboard/establishments/${establishmentId}?message=El establecimiento fue creado como borrador.`,
  );
}

function normalizeWhatsapp(
  value: string,
): string {
  return value.replace(/\D/g, "");
}

function isValidWhatsapp(
  value: string,
): boolean {
  return (
    value.length >= MIN_WHATSAPP_DIGITS &&
    value.length <= MAX_WHATSAPP_DIGITS
  );
}

function normalizeInstagramUrl(
  value: string,
): string {
  const normalizedValue =
    value.trim();

  if (!normalizedValue) {
    return "";
  }

  const username =
    extractInstagramUsername(
      normalizedValue,
    );

  if (!username) {
    return "";
  }

  return `https://www.instagram.com/${username}/`;
}

function extractInstagramUsername(
  value: string,
): string | null {
  const withoutAt = value.startsWith("@")
    ? value.slice(1)
    : value;

  if (
    /^[a-zA-Z0-9._]{1,30}$/.test(
      withoutAt,
    )
  ) {
    return withoutAt;
  }

  const valueWithProtocol =
    /^https?:\/\//i.test(value)
      ? value
      : `https://${value}`;

  try {
    const url = new URL(
      valueWithProtocol,
    );

    const hostname =
      url.hostname
        .toLowerCase()
        .replace(/^www\./, "");

    if (
      hostname !== "instagram.com" &&
      hostname !== "m.instagram.com"
    ) {
      return null;
    }

    const [
      username,
    ] = url.pathname
      .split("/")
      .filter(Boolean);

    if (
      !username ||
      !/^[a-zA-Z0-9._]{1,30}$/.test(
        username,
      )
    ) {
      return null;
    }

    return username;
  } catch {
    return null;
  }
}

async function getValidAmenityIds(
  supabase: Awaited<
    ReturnType<typeof createClient>
  >,
  amenityIds: string[],
): Promise<string[]> {
  const uniqueAmenityIds = [
    ...new Set(
      amenityIds.filter(Boolean),
    ),
  ];

  if (
    uniqueAmenityIds.length === 0
  ) {
    return [];
  }

  const { data, error } =
    await supabase
      .from("amenities")
      .select("id")
      .in(
        "id",
        uniqueAmenityIds,
      )
      .eq("is_active", true)
      .returns<IdRow[]>();

  if (error) {
    throw new Error(
      `Could not validate amenities: ${error.message}`,
    );
  }

  return (data ?? []).map(
    (amenity) => amenity.id,
  );
}