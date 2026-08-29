"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { ESTABLISHMENT_IMAGE_BUCKET, MAX_ESTABLISHMENT_IMAGE_SIZE } from "@/constants/establishmentImages";
import { createClient } from "@/lib/supabase/server";
import { getFormCheckbox, getFormString, getFormStringArray, getOptionalFormNumber } from "@/utils/formData";
import { getEstablishmentImageExtension, validateEstablishmentImage } from "@/utils/establishmentImages";
import type { AccommodationUnitType } from "@/types/accommodationUnit";
import { getCustomAccommodationEntitlement } from "@/services/customPlanEntitlementService";

const VALID_UNIT_TYPES = new Set<AccommodationUnitType>([
  "cabin",
  "apartment",
  "house",
  "room",
  "other",
]);
const MAX_UNIT_IMAGES = 8;
const MAX_CREATION_IMAGE_SIZE = MAX_ESTABLISHMENT_IMAGE_SIZE;

export type AccommodationUnitActionState = {
  error: string | null;
  success?: boolean;
  unitId?: string | null;
};

async function assertComplexAccess(establishmentId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("establishment_members")
    .select(`establishment_id, establishments!inner ( accommodation_mode, categories!inner ( slug ) )`)
    .eq("establishment_id", establishmentId)
    .eq("user_id", user.id)
    .maybeSingle<{
      establishment_id: string;
      establishments: { accommodation_mode: string; categories: { slug: string } };
    }>();

  if (error || !data || data.establishments.categories.slug !== "accommodations" || data.establishments.accommodation_mode !== "complex") {
    throw new Error("No tenés acceso a este complejo.");
  }
  return { supabase, user };
}

export async function createAccommodationUnit(
  _previousState: AccommodationUnitActionState,
  formData: FormData,
): Promise<AccommodationUnitActionState> {
  const establishmentId = getFormString(formData, "establishmentId");
  const name = getFormString(formData, "name");
  const unitType = getFormString(formData, "unitType") as AccommodationUnitType;
  const description = getFormString(formData, "description");
  const pricePerNight = getOptionalFormNumber(formData, "pricePerNight");
  const capacity = getOptionalFormNumber(formData, "capacity");
  const bedrooms = getOptionalFormNumber(formData, "bedrooms");
  const bathrooms = getOptionalFormNumber(formData, "bathrooms");
  const minimumNights = getOptionalFormNumber(formData, "minimumNights");
  const amenityIds = [...new Set(getFormStringArray(formData, "amenityIds"))];

  if (!establishmentId || !name.trim()) return { error: "Ingresá un nombre para la unidad.", success: false };
  if (name.trim().length > 120) return { error: "El nombre de la unidad es demasiado largo.", success: false };
  if (!VALID_UNIT_TYPES.has(unitType)) return { error: "Elegí un tipo de unidad válido.", success: false };
  if (description.length > 1000) return { error: "La descripción no puede superar los 1000 caracteres.", success: false };
  if (capacity === null || !Number.isInteger(capacity) || capacity < 1) return { error: "Ingresá una capacidad válida.", success: false };
  if (bedrooms === null || !Number.isInteger(bedrooms) || bedrooms < 0) return { error: "Ingresá una cantidad válida de dormitorios.", success: false };
  if (bathrooms === null || !Number.isInteger(bathrooms) || bathrooms < 0) return { error: "Ingresá una cantidad válida de baños.", success: false };
  if (minimumNights === null || !Number.isInteger(minimumNights) || minimumNights < 1) return { error: "Ingresá una estadía mínima válida.", success: false };
  if (pricePerNight !== null && pricePerNight < 0) return { error: "Ingresá un precio válido.", success: false };

  try {
    const { supabase, user } = await assertComplexAccess(establishmentId);

    const customAccommodation = await getCustomAccommodationEntitlement(user.id);
    if (customAccommodation) {
      if (customAccommodation.complexEstablishments <= 0 || customAccommodation.complexUnits <= 0) {
        return { error: "Tu plan a medida no incluye un complejo.", success: false };
      }

      const { count: currentUnitCount, error: unitCountError } = await supabase
        .from("accommodation_units")
        .select("id", { count: "exact", head: true })
        .eq("establishment_id", establishmentId);

      if (unitCountError) throw unitCountError;
      if ((currentUnitCount ?? 0) >= customAccommodation.complexUnits) {
        return {
          error: `Tu plan incluye hasta ${customAccommodation.complexUnits} unidades en el complejo. Ampliá tu plan para agregar otra.`,
          success: false,
        };
      }
    }

    const { data: lastUnit } = await supabase
      .from("accommodation_units")
      .select("display_order")
      .eq("establishment_id", establishmentId)
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle<{ display_order: number }>();

    const { data: unit, error } = await supabase.from("accommodation_units").insert({
      establishment_id: establishmentId,
      name: name.trim(),
      unit_type: unitType,
      description: description.trim() || null,
      price_per_night: pricePerNight,
      currency_code: "ARS",
      capacity,
      bedrooms,
      bathrooms,
      minimum_nights: minimumNights,
      has_garage: getFormCheckbox(formData, "hasGarage"),
      allows_pets: getFormCheckbox(formData, "allowsPets"),
      is_available: getFormCheckbox(formData, "isAvailable"),
      display_order: (lastUnit?.display_order ?? -1) + 1,
    }).select("id").single<{ id: string }>();

    if (error || !unit) throw error ?? new Error("UNIT_CREATE_FAILED");

    if (amenityIds.length > 0) {
      const { data: validAmenities, error: amenityError } = await supabase
        .from("amenities")
        .select("id")
        .in("id", amenityIds)
        .eq("is_active", true)
        .returns<{ id: string }[]>();
      if (amenityError) throw amenityError;

      const validIds = (validAmenities ?? []).map((amenity) => amenity.id);
      if (validIds.length > 0) {
        const { error: unitAmenitiesError } = await supabase
          .from("accommodation_unit_amenities")
          .insert(validIds.map((amenityId) => ({ unit_id: unit.id, amenity_id: amenityId })));
        if (unitAmenitiesError) {
          await supabase.from("accommodation_units").delete().eq("id", unit.id);
          throw unitAmenitiesError;
        }
      }
    }

    revalidatePath(`/dashboard/establishments/${establishmentId}/units`);
    revalidatePath(`/dashboard/establishments/${establishmentId}`);
    updateTag("public-content");
    return { error: null, success: true, unitId: unit.id };
  } catch (error) {
    console.error("Could not create accommodation unit:", error);
    return { error: "No pudimos guardar la unidad.", success: false };
  }
}

export async function uploadAccommodationUnitImage(formData: FormData): Promise<{ error: string | null }> {
  const establishmentId = getFormString(formData, "establishmentId");
  const unitId = getFormString(formData, "unitId");
  const image = formData.get("image");
  if (!establishmentId || !unitId || !(image instanceof File) || image.size === 0) return { error: "No pudimos identificar la foto." };
  if (image.size > MAX_CREATION_IMAGE_SIZE) return { error: "Cada foto original puede pesar hasta 15 MB." };

  const validation = validateEstablishmentImage(image);
  if (!validation.valid) return { error: validation.message };

  try {
    const { supabase, user } = await assertComplexAccess(establishmentId);
    const { data: unit } = await supabase
      .from("accommodation_units")
      .select("id")
      .eq("id", unitId)
      .eq("establishment_id", establishmentId)
      .maybeSingle<{ id: string }>();
    if (!unit) return { error: "La unidad no pertenece a este complejo." };

    const { count } = await supabase
      .from("accommodation_unit_images")
      .select("id", { count: "exact", head: true })
      .eq("unit_id", unitId);
    const imageCount = count ?? 0;
    if (imageCount >= MAX_UNIT_IMAGES) return { error: `La unidad admite hasta ${MAX_UNIT_IMAGES} fotos.` };

    const extension = getEstablishmentImageExtension(image);
    const storagePath = `${user.id}/${establishmentId}/units/${unitId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(ESTABLISHMENT_IMAGE_BUCKET)
      .upload(storagePath, image, { contentType: image.type, cacheControl: "3600", upsert: false });
    if (uploadError) throw uploadError;

    const { error: imageError } = await supabase.from("accommodation_unit_images").insert({
      unit_id: unitId,
      storage_path: storagePath,
      alt_text: null,
      display_order: imageCount,
      is_cover: imageCount === 0,
    });
    if (imageError) {
      await supabase.storage.from(ESTABLISHMENT_IMAGE_BUCKET).remove([storagePath]);
      throw imageError;
    }

    revalidatePath(`/dashboard/establishments/${establishmentId}/units`);
    updateTag("public-content");
    return { error: null };
  } catch (error) {
    console.error("Could not upload accommodation unit image:", error);
    return { error: "No pudimos subir una de las fotos de la unidad." };
  }
}

export async function deleteAccommodationUnit(formData: FormData): Promise<void> {
  const establishmentId = getFormString(formData, "establishmentId");
  const unitId = getFormString(formData, "unitId");
  if (!establishmentId || !unitId) return;

  const { supabase } = await assertComplexAccess(establishmentId);
  const { data: images } = await supabase
    .from("accommodation_unit_images")
    .select("storage_path")
    .eq("unit_id", unitId)
    .returns<{ storage_path: string }[]>();

  const { error } = await supabase
    .from("accommodation_units")
    .delete()
    .eq("id", unitId)
    .eq("establishment_id", establishmentId);

  if (error) throw new Error(`Could not delete accommodation unit: ${error.message}`);
  const paths = (images ?? []).map((image) => image.storage_path);
  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage.from(ESTABLISHMENT_IMAGE_BUCKET).remove(paths);
    if (storageError) console.error("Could not delete accommodation unit image files:", storageError);
  }

  revalidatePath(`/dashboard/establishments/${establishmentId}/units`);
  revalidatePath(`/dashboard/establishments/${establishmentId}`);
  updateTag("public-content");
}
