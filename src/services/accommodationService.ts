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

export async function getPublishedAccommodations(
  citySlug: string,
): Promise<AccommodationListing[]> {
  try {
    return await findPublishedAccommodationsByCity(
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