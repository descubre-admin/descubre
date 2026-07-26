import type { SupabaseClient } from "@supabase/supabase-js";

import { getActiveAmenitiesRepository } from "@/repositories/amenityRepository";
import type { Amenity } from "@/types/amenity";

export async function getActiveAmenitiesService(
  supabase: SupabaseClient
): Promise<Amenity[]> {
  return getActiveAmenitiesRepository(supabase);
}