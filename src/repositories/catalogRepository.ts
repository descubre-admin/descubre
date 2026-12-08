import { createClient } from "@/lib/supabase/server";

import type { SelectOption } from "@/types/selectOption";

type CatalogRow = {
  id: string;
  name: string;
  slug: string;
};

export async function findActiveCities(): Promise<
  SelectOption[]
> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cities")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("name")
    .returns<CatalogRow[]>();

  if (error) {
    throw new Error(
      `Could not load cities: ${error.message}`,
    );
  }

  return data ?? [];
}


export async function findActiveCityBySlug(
  citySlug: string,
): Promise<SelectOption | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cities")
    .select("id, name, slug")
    .eq("slug", citySlug)
    .eq("is_active", true)
    .eq("is_public", true)
    .maybeSingle()
    .overrideTypes<
      CatalogRow | null,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not load city: ${error.message}`,
    );
  }

  return data;
}

export async function findActiveCategories(): Promise<
  SelectOption[]
> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("display_order")
    .returns<CatalogRow[]>();

  if (error) {
    throw new Error(
      `Could not load categories: ${error.message}`,
    );
  }

  return data ?? [];
}
