import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import { createPublicClient } from "@/lib/supabase/public";

import { findPublicBlockedPeriodsByAccommodation } from "@/repositories/accommodationRepository";
import type { FeaturedAccommodation } from "@/types/featuredAccommodation";

type FeaturedAccommodationRow = {
  id: string;
  accommodation_mode: "individual" | "complex" | null;
  slug: string;
  name: string;
  description: string | null;
  whatsapp: string | null;
  cities: {
    name: string;
    slug: string;
  };
  accommodations: {
    price_per_night: number | null;
    currency_code: string;
    capacity: number;
    bedrooms: number;
    bathrooms: number;
    distance_to_beach_meters: number | null;
    has_garage: boolean;
    allows_pets: boolean;
    is_available: boolean;
  };
};

type CoverImageRow = {
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
};

export async function findFeaturedAccommodations(
  citySlug: string,
  limit = 6,
): Promise<FeaturedAccommodation[]> {
  const supabase = createPublicClient();

  const {
    data: establishments,
    error: establishmentsError,
  } = await supabase
    .from("establishments")
    .select(`
      id,
      accommodation_mode,
      slug,
      name,
      description,
      whatsapp,
      cities!inner (
        name,
        slug
      ),
      categories!inner (
        slug
      ),
      accommodations!inner (
        price_per_night,
        currency_code,
        capacity,
        bedrooms,
        bathrooms,
        distance_to_beach_meters,
        has_garage,
        allows_pets,
        is_available
      )
    `)
    .eq("cities.slug", citySlug)
    .eq("categories.slug", "accommodations")
    .eq("status", "published")
    .eq("cities.is_active", true)
    .eq("cities.is_public", true)
    .eq("accommodations.is_available", true)
    .order("updated_at", {
      ascending: false,
    })
    .limit(limit)
    .overrideTypes<
      FeaturedAccommodationRow[],
      { merge: false }
    >();

  if (establishmentsError) {
    throw new Error(
      `Could not load featured accommodations: ${establishmentsError.message}`,
    );
  }

  if (!establishments?.length) {
    return [];
  }

  const establishmentIds = establishments.map(
    (establishment) => establishment.id,
  );

  const { data: coverImages, error: imagesError } =
    await supabase
      .from("establishment_images")
      .select(`
        establishment_id,
        storage_path,
        alt_text
      `)
      .in("establishment_id", establishmentIds)
      .eq("is_cover", true)
      .overrideTypes<
        CoverImageRow[],
        { merge: false }
      >();

  if (imagesError) {
    throw new Error(
      `Could not load featured accommodation images: ${imagesError.message}`,
    );
  }

  const coverImageByEstablishmentId = new Map(
    (coverImages ?? []).map((image) => [
      image.establishment_id,
      image,
    ]),
  );

  const blockedPeriods = await findPublicBlockedPeriodsByAccommodation(
    establishments
      .filter((establishment) => establishment.accommodation_mode !== "complex")
      .map((establishment) => establishment.id),
  );

  return establishments.map((establishment) => {
    const accommodation =
      establishment.accommodations;

    const coverImage =
      coverImageByEstablishmentId.get(
        establishment.id,
      );

    const coverImageUrl = coverImage
      ? supabase.storage
          .from(ESTABLISHMENT_IMAGE_BUCKET)
          .getPublicUrl(coverImage.storage_path)
          .data.publicUrl
      : null;

    return {
      id: establishment.id,
      slug: establishment.slug,
      name: establishment.name,
      description: establishment.description,
      cityName: establishment.cities.name,
      citySlug: establishment.cities.slug,
      whatsapp: establishment.whatsapp,
      pricePerNight:
        accommodation.price_per_night,
      currencyCode:
        accommodation.currency_code,
      capacity: accommodation.capacity,
      bedrooms: accommodation.bedrooms,
      bathrooms: accommodation.bathrooms,
      distanceToBeach:
        accommodation.distance_to_beach_meters,
      hasGarage:
        accommodation.has_garage,
      allowsPets:
        accommodation.allows_pets,
      isAvailable:
        accommodation.is_available,
      blockedPeriods: blockedPeriods.get(establishment.id),
      coverImageUrl,
      coverImageAlt:
        coverImage?.alt_text ??
        establishment.name,
    };
  });
}
