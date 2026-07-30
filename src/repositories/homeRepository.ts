import { createClient } from "@/lib/supabase/server";
import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import type { FeaturedAccommodation } from "@/types/featuredAccommodation";

type FeaturedAccommodationRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cities: {
    name: string;
    slug: string;
  };
  accommodations: {
    price_per_night: number | null;
    currency_code: string;
    capacity: number;
    bedrooms: number;
    distance_to_beach_meters: number | null;
    is_available: boolean;
  };
};

type CoverImageRow = {
  establishment_id: string;
  storage_path: string;
};

export async function findFeaturedAccommodations(
  citySlug: string,
  limit = 6,
): Promise<FeaturedAccommodation[]> {
  const supabase = await createClient();

  const {
    data: establishments,
    error: establishmentsError,
  } = await supabase
    .from("establishments")
    .select(`
      id,
      slug,
      name,
      description,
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
        distance_to_beach_meters,
        is_available
      )
    `)
    .eq("cities.slug", citySlug)
    .eq("categories.slug", "accommodations")
    .eq("status", "published")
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
        storage_path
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
      image.storage_path,
    ]),
  );

  return establishments.map((establishment) => {
    const accommodation =
      establishment.accommodations;

    const coverImagePath =
      coverImageByEstablishmentId.get(
        establishment.id,
      );

    const coverImageUrl = coverImagePath
      ? supabase.storage
          .from(ESTABLISHMENT_IMAGE_BUCKET)
          .getPublicUrl(coverImagePath).data.publicUrl
      : null;

    return {
      id: establishment.id,
      slug: establishment.slug,
      name: establishment.name,
      description: establishment.description,
      cityName: establishment.cities.name,
      citySlug: establishment.cities.slug,
      pricePerNight:
        accommodation.price_per_night,
      currencyCode:
        accommodation.currency_code,
      capacity: accommodation.capacity,
      bedrooms: accommodation.bedrooms,
      distanceToBeach:
        accommodation.distance_to_beach_meters,
      coverImageUrl,
    };
  });
}