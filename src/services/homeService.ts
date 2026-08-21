import { unstable_cache } from "next/cache";
import { findFeaturedAccommodations } from "@/repositories/homeRepository";

import type { FeaturedAccommodation } from "@/types/featuredAccommodation";

const getCachedFeaturedAccommodations = unstable_cache(
  async (
    citySlug: string,
    limit: number,
  ): Promise<FeaturedAccommodation[]> =>
    findFeaturedAccommodations(citySlug, limit),
  ["public-featured-accommodations"],
  {
    revalidate: 300,
    tags: ["public-content"],
  },
);

export async function getFeaturedAccommodations(
  citySlug: string,
  limit = 6,
): Promise<FeaturedAccommodation[]> {
  return getCachedFeaturedAccommodations(citySlug, limit);
}