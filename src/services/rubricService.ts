import type { SupabaseClient } from "@supabase/supabase-js";
import { getActiveRubricsByCategoryRepository } from "@/repositories/rubricRepository";
import type { EstablishmentRubric } from "@/types/rubric";

export async function getActiveRubricsByCategory(
  supabase: SupabaseClient,
  categorySlug: string,
): Promise<EstablishmentRubric[]> {
  return getActiveRubricsByCategoryRepository(supabase, categorySlug);
}

export async function validateRubricSelection(
  supabase: SupabaseClient,
  categorySlug: string,
  rubricIds: string[],
): Promise<string[]> {
  const uniqueIds = Array.from(new Set(rubricIds.filter(Boolean)));

  if (uniqueIds.length < 1 || uniqueIds.length > 5) {
    throw new Error("INVALID_RUBRIC_COUNT");
  }

  const { data, error } = await supabase
    .from("establishment_rubrics")
    .select(`
      id,
      categories!inner (slug)
    `)
    .in("id", uniqueIds)
    .eq("is_active", true)
    .eq("categories.slug", categorySlug)
    .overrideTypes<{ id: string }[], { merge: false }>();

  if (error) {
    throw new Error(`Could not validate rubrics: ${error.message}`);
  }

  if ((data ?? []).length !== uniqueIds.length) {
    throw new Error("INVALID_RUBRIC_SELECTION");
  }

  return uniqueIds;
}
