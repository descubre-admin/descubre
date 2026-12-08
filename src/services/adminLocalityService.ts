import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function requireLocalityAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role,account_status")
    .eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin" || profile.account_status !== "active") redirect("/dashboard");

  return createAdminClient();
}
