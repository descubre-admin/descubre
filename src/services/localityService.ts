import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type PublicLocality = {
  id: string;
  name: string;
  slug: string;
  province: string;
  country_code: string;
  cover_image_url: string | null;
};

export const localityCacheTag = "public-localities";

export const getActiveLocalities = unstable_cache(async (): Promise<PublicLocality[]> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];

  const { data, error } = await createPublicClient().from("cities")
    .select("id,name,slug,province,country_code,cover_image_url").eq("is_active", true).eq("is_public", true)
    .order("name").overrideTypes<PublicLocality[], { merge: false }>();

  if (error) throw new Error(`No se pudieron cargar las localidades: ${error.message}`);
  return data ?? [];
}, ["active-localities"], { revalidate: 300, tags: [localityCacheTag] });
