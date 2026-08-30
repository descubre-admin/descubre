import { unstable_cache } from "next/cache";

import { findPublishedAccommodationsByCity } from "@/repositories/accommodationRepository";

import type { AccommodationListing } from "@/types/accommodationListing";

type AccommodationServiceErrorCode =
  "LOAD_ACCOMMODATIONS_FAILED";

export class AccommodationServiceError extends Error {
  constructor(
    public readonly code: AccommodationServiceErrorCode,
    message: string,
  ) {
    super(message);

    this.name = "AccommodationServiceError";
  }
}

const getCachedPublishedAccommodations = unstable_cache(
  async (citySlug: string): Promise<AccommodationListing[]> =>
    findPublishedAccommodationsByCity(citySlug),
  ["published-accommodations"],
  {
    revalidate: 60,
    tags: ["public-content", "public-accommodations"],
  },
);

export async function getPublishedAccommodations(
  citySlug: string,
): Promise<AccommodationListing[]> {
  try {
    return await getCachedPublishedAccommodations(
      citySlug,
    );
  } catch (error) {
    console.error(
      "Could not load published accommodations:",
      error,
    );

    throw new AccommodationServiceError(
      "LOAD_ACCOMMODATIONS_FAILED",
      "No pudimos cargar los alojamientos.",
    );
  }
}