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