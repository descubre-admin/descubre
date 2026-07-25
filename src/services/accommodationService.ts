import { findPublishedAccommodationsByCity } from "@/repositories/accommodationRepository";

import type { AccommodationListing } from "@/types/accommodationListing";

export async function getPublishedAccommodations(
  citySlug: string,
): Promise<AccommodationListing[]> {
  return findPublishedAccommodationsByCity(citySlug);
}