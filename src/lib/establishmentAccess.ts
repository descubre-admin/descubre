import { createClient } from "@/lib/supabase/server";

/** Si la persona con sesión iniciada administra el negocio. */
export async function canManageEstablishment(establishmentId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase.from("establishment_members").select("role")
    .eq("establishment_id", establishmentId).eq("user_id", user.id)
    .in("role", ["owner", "manager"]).maybeSingle();
  return !!data;
}
