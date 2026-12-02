import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { BusinessEventTracker } from "@/components/businesses/BusinessEventTracker";
import { DesignedBusinessMenu } from "@/components/menu/DesignedBusinessMenu";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { PublicBusinessMenu } from "@/components/menu/PublicBusinessMenu";
import { createClient } from "@/lib/supabase/server";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";

type BusinessRow = {
  name: string;
  slug: string;
  status: string;
  cities: { slug: string } | { slug: string }[] | null;
};

export default async function PublicMenuPage({
  params,
}: {
  params: Promise<{ establishmentId: string }>;
}) {
  const { establishmentId } = await params;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("establishments")
    .select("name,slug,status,cities(slug)")
    .eq("id", establishmentId)
    .eq("status", "published")
    .maybeSingle()
    .overrideTypes<BusinessRow | null, { merge: false }>();

  if (!business) notFound();

  const [items, { data: menuDesign }] = await Promise.all([
    findBusinessMenuItems(establishmentId),
    createAdminClient().from("business_menu_designs").select("published")
      .eq("establishment_id", establishmentId).maybeSingle<{ published: BusinessMenuDesign | null }>(),
  ]);
  if (!items.length) notFound();

  const city = Array.isArray(business.cities)
    ? business.cities[0]
    : business.cities;

  const href = city
    ? `/${city.slug}/businesses/${business.slug}`
    : "/businesses";

  return (
    <main className="min-h-screen bg-[#F7F8F9]">
      <BusinessEventTracker
        establishmentId={establishmentId}
        eventType="menu_view"
      />

      <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
        <Link
          href={href}
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          Volver a {business.name}
        </Link>
      </div>

      {menuDesign?.published
        ? <DesignedBusinessMenu businessName={business.name} items={items} design={menuDesign.published} />
        : <PublicBusinessMenu businessName={business.name} items={items} />}

      <footer className="pb-8 text-center text-[11px] font-bold uppercase tracking-[.16em] text-primary/60">
        Menú creado con Descubre
      </footer>
    </main>
  );
}
