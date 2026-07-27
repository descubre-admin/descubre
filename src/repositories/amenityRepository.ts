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

function mapAmenityRow(
  row: AmenityRow,
): Amenity {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    iconName: row.icon_name,
    category: row.category,
    displayOrder: row.display_order,
  };
}

export async function getActiveAmenitiesRepository(
  supabase: SupabaseClient,
): Promise<Amenity[]> {
  const { data, error } = await supabase
    .from("amenities")
    .select(`
      id,
      name,
      slug,
      icon_name,
      category,
      display_order
    `)
    .eq("is_active", true)
    .order("category", {
      ascending: true,
    })
    .order("display_order", {
      ascending: true,
    })
    .returns<AmenityRow[]>();

  if (error) {
    throw new Error(
      `Could not load active amenities: ${error.message}`,
    );
  }

  return (data ?? []).map(mapAmenityRow);
}