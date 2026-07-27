import type { SupabaseClient } from "@supabase/supabase-js";

import { getActiveAmenitiesRepository } from "@/repositories/amenityRepository";

import type { Amenity } from "@/types/amenity";

type AmenityServiceErrorCode =
  "LOAD_AMENITIES_FAILED";

export class AmenityServiceError extends Error {
  constructor(
    public readonly code: AmenityServiceErrorCode,
    message: string,
  ) {
    super(message);

    this.name = "AmenityServiceError";
  }
}

export async function getActiveAmenitiesService(
  supabase: SupabaseClient,
): Promise<Amenity[]> {
  try {
    return await getActiveAmenitiesRepository(
      supabase,
    );
  } catch (error) {
    console.error(
      "Could not load active amenities:",
      error,
    );

    throw new AmenityServiceError(
      "LOAD_AMENITIES_FAILED",
      "No pudimos cargar los servicios disponibles.",
    );
  }
}