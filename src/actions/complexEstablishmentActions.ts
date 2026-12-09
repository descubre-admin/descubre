"use server";

import { MAX_ESTABLISHMENT_IMAGE_SIZE } from "@/constants/establishmentImages";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createEstablishmentDraft as createEstablishmentDraftService } from "@/services/establishmentService";
import { uploadEstablishmentImageService } from "@/services/establishmentImageService";
import { validateRubricSelection } from "@/services/rubricService";
import { validateEstablishmentImage } from "@/utils/establishmentImages";
import { generateSlug } from "@/utils/generateSlug";
import {
  getFormString,
  getFormStringArray,
  getOptionalFormNumber,
} from "@/utils/formData";

const MIN_NAME_LENGTH = 3;
const MAX_NAME_LENGTH = 120;
const MAX_SHORT_DESCRIPTION_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 5_000;
const MAX_ADDRESS_LENGTH = 250;
const MIN_WHATSAPP_DIGITS = 8;
const MAX_WHATSAPP_DIGITS = 15;
const MAX_INSTAGRAM_URL_LENGTH = 500;

type CategoryRow = { id: string; slug: string };
type IdRow = { id: string };

export type CreateComplexState = {
  error: string | null;
  establishmentId?: string | null;
};

export async function createComplexDraft(
  _previousState: CreateComplexState,
  formData: FormData,
): Promise<CreateComplexState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const name = getFormString(formData, "name");
  const cityId = getFormString(formData, "cityId");
  const categoryId = getFormString(formData, "categoryId");
  const shortDescription = getFormString(formData, "shortDescription");
  const description = getFormString(formData, "description");
  const address = getFormString(formData, "address");
  const rawWhatsapp = getFormString(formData, "whatsapp");
  const rawInstagramUrl = getFormString(formData, "instagramUrl");
  const latitude = getOptionalFormNumber(formData, "latitude");
  const longitude = getOptionalFormNumber(formData, "longitude");

  if (!name || !cityId || !categoryId) {
    return { error: "Completá el nombre, la ciudad y la categoría." };
  }

  if (name.length < MIN_NAME_LENGTH || name.length > MAX_NAME_LENGTH) {
    return {
      error: `El nombre debe tener entre ${MIN_NAME_LENGTH} y ${MAX_NAME_LENGTH} caracteres.`,
    };
  }

  if (shortDescription.length > MAX_SHORT_DESCRIPTION_LENGTH) {
    return {
      error: `La descripción corta no puede superar los ${MAX_SHORT_DESCRIPTION_LENGTH} caracteres.`,
    };
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return {
      error: `La descripción completa no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`,
    };
  }

  if (address.length > MAX_ADDRESS_LENGTH) {
    return {
      error: `La dirección no puede superar los ${MAX_ADDRESS_LENGTH} caracteres.`,
    };
  }

  const whatsapp = rawWhatsapp.replace(/\D/g, "");
  if (rawWhatsapp && (whatsapp.length < MIN_WHATSAPP_DIGITS || whatsapp.length > MAX_WHATSAPP_DIGITS)) return { error: "Ingresá un número de WhatsApp válido con código de país." };
  if (rawInstagramUrl.length > MAX_INSTAGRAM_URL_LENGTH) return { error: "El enlace de Instagram es demasiado largo." };

  const instagramUrl = normalizeInstagramUrl(rawInstagramUrl);
  if (rawInstagramUrl && !instagramUrl) return { error: "Ingresá un usuario o enlace de Instagram válido." };

  const hasOnlyOneCoordinate = (latitude === null) !== (longitude === null);
  if (hasOnlyOneCoordinate) return { error: "Marcá la ubicación completa del complejo en el mapa." };

  const [categoryResult, cityResult] = await Promise.all([
    supabase.from("categories").select("id, slug").eq("id", categoryId).eq("is_active", true).maybeSingle<CategoryRow>(),
    supabase.from("cities").select("id").eq("id", cityId).eq("is_active", true).maybeSingle<IdRow>(),
  ]);

  if (categoryResult.error || categoryResult.data?.slug !== "accommodations") return { error: "La categoría seleccionada no corresponde a alojamientos." };
  if (cityResult.error || !cityResult.data) return { error: "La ciudad seleccionada no es válida." };

  let rubricIds: string[];
  try {
    rubricIds = await validateRubricSelection(supabase, "accommodations", getFormStringArray(formData, "rubricIds"));
  } catch (error) {
    console.error("Could not validate complex rubrics:", error);
    return { error: "Elegí entre 1 y 5 rubros válidos para el complejo." };
  }

  const amenityIds = getFormStringArray(formData, "amenityIds");
  const baseSlug = generateSlug(name);
  if (!baseSlug) return { error: "No pudimos generar un identificador válido." };

  let establishmentId: string;
  try {
    establishmentId = await createEstablishmentDraftService(user.id, {
      name,
      slug: `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`,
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
        pricePerNight: null,
        capacity: 1,
        bedrooms: 0,
        bathrooms: 0,
        minimumNights: 1,
        distanceToBeachMeters: null,
        hasGarage: false,
        allowsPets: false,
        isAvailable: true,
        amenityIds,
      },
    });
  } catch (error) {
    console.error("Could not create accommodation complex:", error);
    const errorCode = error instanceof Error ? error.message : "";
    const messages: Record<string, string> = {
      ACCOUNT_NOT_ACTIVE: "Tu cuenta todavía debe ser aprobada antes de crear publicaciones.",
      PLAN_REQUIRED: "Necesitás elegir un plan para comenzar a publicar.",
      PLAN_CATEGORY_NOT_ALLOWED: "Tu plan no permite crear alojamientos.",
      PLAN_LIMIT_REACHED: "Alcanzaste el límite de publicaciones de tu plan.",
      PLAN_CATEGORY_NOT_AVAILABLE: "La categoría de alojamientos todavía no está disponible para tu plan.",
      PLAN_CREATION_NOT_ALLOWED: "Tu plan actual no permite crear esta publicación.",
      INVALID_ESTABLISHMENT_CATEGORY: "La categoría seleccionada no es válida.",
    };
    return { error: messages[errorCode] ?? "No pudimos crear el complejo." };
  }

  const { error: modeError } = await supabase.rpc("set_accommodation_mode", {
    target_establishment_id: establishmentId,
    target_mode: "complex",
  });

  if (modeError) {
    const { error: cleanupError } = await supabase.rpc("delete_establishment", {
      target_establishment_id: establishmentId,
      confirmation_name: name,
    });
    if (cleanupError) {
      console.error("Could not remove incomplete complex draft:", cleanupError);
      return { error: "No pudimos activar el complejo. Revisá el borrador en tu panel." };
    }
    if (modeError.message === "CUSTOM_COMPLEX_COUNT_REACHED") {
      return { error: "Alcanzaste la cantidad de complejos que permite tu plan." };
    }
    console.error("Could not mark establishment as complex:", modeError);
    return { error: "No pudimos activar el complejo. Volvé a intentar." };
  }

  return { error: null, establishmentId };
}

export async function uploadComplexCreationImage(formData: FormData): Promise<{ error: string | null }> {
  const establishmentId = getFormString(formData, "establishmentId");
  const image = formData.get("image");
  if (!establishmentId || !(image instanceof File) || image.size === 0) return { error: "No pudimos identificar la foto." };
  if (image.size > MAX_ESTABLISHMENT_IMAGE_SIZE) return { error: "Cada foto original puede pesar hasta 15 MB." };

  const validation = validateEstablishmentImage(image);
  if (!validation.valid) return { error: validation.message };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select("establishment_id")
    .eq("establishment_id", establishmentId)
    .eq("user_id", user.id)
    .maybeSingle<{ establishment_id: string }>();
  if (!membership) return { error: "No tenés acceso a este complejo." };

  try {
    await uploadEstablishmentImageService({ establishmentId, userId: user.id, image, altText: "Foto general del complejo" });
  } catch (error) {
    console.error("Could not upload complex creation image:", error);
    return { error: "No pudimos subir una de las fotos del complejo." };
  }

  revalidatePath(`/dashboard/establishments/${establishmentId}`);
  updateTag("public-content");
  return { error: null };
}


function normalizeInstagramUrl(value: string): string {
  const normalizedValue = value.trim();
  if (!normalizedValue) return "";

  let username = normalizedValue;
  if (username.startsWith("@")) username = username.slice(1);
  else {
    try {
      const url = new URL(username.startsWith("http") ? username : `https://${username}`);
      if (!url.hostname.toLowerCase().includes("instagram.com")) return "";
      username = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } catch {
      // Plain username without @.
    }
  }

  username = username.trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(username)) return "";
  return `https://www.instagram.com/${username}/`;
}
