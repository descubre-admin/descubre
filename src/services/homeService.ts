import { findFeaturedAccommodations } from "@/repositories/homeRepository";

import type { FeaturedAccommodation } from "@/types/featuredAccommodation";

export async function getFeaturedAccommodations(
  citySlug: string,
  limit = 6,
): Promise<FeaturedAccommodation[]> {
  return findFeaturedAccommodations(
    citySlug,
    limit,
  );
}