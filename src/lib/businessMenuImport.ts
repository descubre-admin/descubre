import { createClient } from "@/lib/supabase/server";

export type ImportedMenuItem = {
  id: string;
  category: string;
  name: string;
  price: number | null;
  description: string;
};

export const maxImportedMenuItems = 400;
export const menuUuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

export async function getMenuImporter(establishmentId: string) {
  if (!menuUuid.test(establishmentId)) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, membership, business] = await Promise.all([
    supabase.from("profiles").select("account_status").eq("id", user.id).maybeSingle(),
    supabase.from("establishment_members").select("role").eq("establishment_id", establishmentId)
      .eq("user_id", user.id).in("role", ["owner", "manager"]).maybeSingle(),
    supabase.from("establishments").select("id,categories!inner(slug),cities(slug)").eq("id", establishmentId)
      .eq("categories.slug", "businesses").maybeSingle<{ id: string; cities: { slug: string } | { slug: string }[] | null }>(),
  ]);
  return profile.data?.account_status === "active" && membership.data && business.data
    ? { supabase, city: Array.isArray(business.data.cities) ? business.data.cities[0]?.slug : business.data.cities?.slug }
    : null;
}
