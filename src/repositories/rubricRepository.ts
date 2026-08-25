import type { SupabaseClient } from "@supabase/supabase-js";
import type { EstablishmentRubric } from "@/types/rubric";

type RubricRow = {
  id: string;
  name: string;
  slug: string;
};

export async function getActiveRubricsByCategoryRepository(
  supabase: SupabaseClient,
  categorySlug: string,
): Promise<EstablishmentRubric[]> {
  const { data, error } = await supabase
    .from("establishment_rubrics")
    .select(`
      id,
      name,
      slug,
      categories!inner (slug)
    `)
    .eq("categories.slug", categorySlug)
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true })
    .overrideTypes<RubricRow[], { merge: false }>();

  if (error) {
    throw new Error(`Could not load establishment rubrics: ${error.message}`);
  }

  return data ?? [];
}
