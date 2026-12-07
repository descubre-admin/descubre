import { MenuFileViewer } from "@/components/menu/MenuFileViewer";
import { menuFilesBucket } from "@/lib/businessMenuFiles";
import { notFound } from "next/navigation";

import { BusinessEventTracker } from "@/components/businesses/BusinessEventTracker";
import { DesignedBusinessMenu } from "@/components/menu/DesignedBusinessMenu";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { PublicBusinessMenu } from "@/components/menu/PublicBusinessMenu";
import { createClient } from "@/lib/supabase/server";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";

type BusinessRow = {
  name: string;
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
    .select("name")
    .eq("id", establishmentId)
    .eq("status", "published")
    .maybeSingle()
    .overrideTypes<BusinessRow | null, { merge: false }>();

  if (!business) notFound();

  const admin = createAdminClient();
  const { data: original } = await admin.from("business_menu_files").select("paths,is_active")
    .eq("establishment_id", establishmentId).maybeSingle<{ paths: string[]; is_active: boolean }>();
  const items = original?.is_active ? [] : await findBusinessMenuItems(establishmentId);
  const paths = original?.is_active ? original.paths : [];
  const urls = paths.map((path) => supabase.storage.from(menuFilesBucket).getPublicUrl(path).data.publicUrl);
  const { data: menuDesign } = items.length ? await admin.from("business_menu_designs").select("published")
    .eq("establishment_id", establishmentId).maybeSingle<{ published: BusinessMenuDesign | null }>()
    : { data: null };

  return (
    <main className="min-h-screen bg-[#F7F8F9]">
      <BusinessEventTracker
        establishmentId={establishmentId}
        eventType="menu_view"
      />

      {urls.length ? (
        <section aria-label={`Carta de ${business.name}`} className="mx-auto max-w-5xl">
          <MenuFileViewer urls={urls} pdf={paths[0].endsWith(".pdf")} onlyPages />
        </section>
      ) : !items.length ? (
        <section className="mx-auto max-w-3xl space-y-3 px-4 py-6">
          <h1 className="text-3xl font-bold">{business.name}</h1>
          <p>Carta temporalmente no disponible.</p>
        </section>
      ) : menuDesign?.published
        ? <DesignedBusinessMenu businessName={business.name} items={items} design={menuDesign.published} />
        : <PublicBusinessMenu businessName={business.name} items={items} />}

    </main>
  );
}
