import { notFound, redirect } from "next/navigation";

import { BusinessMenuDesigner } from "@/components/menu/BusinessMenuDesigner";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { defaultBusinessMenuDesign, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";

export default async function MenuDesignPage({ params }: { params: Promise<{ establishmentId: string }> }) {
  const { establishmentId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: member } = await supabase.from("establishment_members").select("role")
    .eq("establishment_id", establishmentId).eq("user_id", user.id)
    .in("role", ["owner", "manager"]).maybeSingle();
  if (!member) notFound();

  const [{ data: business }, items, { data: design, error }, { data: file }] = await Promise.all([
    supabase.from("establishments").select("name").eq("id", establishmentId).maybeSingle(),
    findBusinessMenuItems(establishmentId),
    createAdminClient().from("business_menu_designs").select("draft").eq("establishment_id", establishmentId)
      .maybeSingle<{ draft: BusinessMenuDesign }>(),
    createAdminClient().from("business_menu_files").select("establishment_id")
      .eq("establishment_id", establishmentId).eq("is_active", true).maybeSingle(),
  ]);
  if (!business) notFound();
  if (error) throw new Error("Could not load menu design");

  return <BusinessMenuDesigner id={establishmentId} businessName={business.name} items={items} fileActive={!!file} initialDesign={design?.draft ?? defaultBusinessMenuDesign} />;
}
