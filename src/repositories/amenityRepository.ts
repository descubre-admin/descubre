import type { SupabaseClient } from "@supabase/supabase-js";

import type { Amenity } from "@/types/amenity";

type AmenityRow = {
  id: string;
  name: string;
  slug: string;
  icon_name: string | null;
  category: string | null;
  display_order: number;
};

export async function getActiveAmenitiesRepository(
  supabase: SupabaseClient
): Promise<Amenity[]> {
  const { data, error } = await supabase
    .from("amenities")
    .select(
      `
        id,
        name,
        slug,
        icon_name,
        category,
        display_order
      `
    )
    .eq("is_active", true)
    .order("category", { ascending: true })
    .order("display_order", { ascending: true });

  if (error) {
    throw new Error(
      `No se pudieron obtener los servicios: ${error.message}`
    );
  }

  return ((data ?? []) as AmenityRow[]).map((amenity) => ({
    id: amenity.id,
    name: amenity.name,
    slug: amenity.slug,
    iconName: amenity.icon_name,
    category: amenity.category,
    displayOrder: amenity.display_order,
  }));
}