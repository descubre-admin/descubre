import { createClient } from "@/lib/supabase/server";

import type { AccommodationListing } from "@/types/accommodationListing";

type EstablishmentRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  whatsapp: string | null;
  accommodations:
    | {
        price_per_night: number | null;
        currency_code: string;
        capacity: number;
        bedrooms: number;
        bathrooms: number;
        distance_to_beach_meters: number | null;
        has_garage: boolean;
        allows_pets: boolean;
        is_available: boolean;
      }
    | {
        price_per_night: number | null;
        currency_code: string;
        capacity: number;
        bedrooms: number;
        bathrooms: number;
        distance_to_beach_meters: number | null;
        has_garage: boolean;
        allows_pets: boolean;
        is_available: boolean;
      }[];
};

export async function findPublishedAccommodationsByCity(
  citySlug: string,
): Promise<AccommodationListing[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishments")
    .select(`
      id,
      slug,
      name,
      description,
      whatsapp,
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
      ),
      cities!inner (
        slug
      ),
      categories!inner (
        slug
      )
    `)
    .eq("cities.slug", citySlug)
    .eq("categories.slug", "accommodations")
    .eq("status", "published")
    .returns<EstablishmentRow[]>();

  if (error) {
    throw new Error(
      `Could not load accommodations: ${error.message}`,
    );
  }

  return (data ?? []).map((establishment) => {
    const accommodation = Array.isArray(establishment.accommodations)
      ? establishment.accommodations[0]
      : establishment.accommodations;

    return {
      id: establishment.id,
      slug: establishment.slug,
      name: establishment.name,
      description: establishment.description,
      whatsapp: establishment.whatsapp,
      pricePerNight: accommodation.price_per_night,
      currencyCode: accommodation.currency_code,
      capacity: accommodation.capacity,
      bedrooms: accommodation.bedrooms,
      bathrooms: accommodation.bathrooms,
      distanceToBeach: accommodation.distance_to_beach_meters,
      hasGarage: accommodation.has_garage,
      allowsPets: accommodation.allows_pets,
      isAvailable: accommodation.is_available,
    };
  });
}