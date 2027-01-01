import type { CSSProperties } from "react";
import { MenuChooser, MenuSwitcher } from "@/components/menu/MenuChooser";
import { MenuPromotions } from "@/components/menu/MenuPromotions";
import { promotionsForMenu } from "@/lib/menuPromotions";
import { findEstablishmentPublicPromotions } from "@/repositories/promotionRepository";
import { canManageEstablishment } from "@/lib/establishmentAccess";
import { publicMenus } from "@/lib/businessMenus";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";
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
  searchParams,
}: {
  params: Promise<{ establishmentId: string }>;
  searchParams: Promise<{ carta?: string | string[] }>;
}) {
  const { establishmentId } = await params;
  const { carta } = await searchParams;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("establishments")
    .select("name")
    .eq("id", establishmentId)
    .eq("status", "published")
    .maybeSingle()
    .overrideTypes<BusinessRow | null, { merge: false }>();

  if (!business) notFound();

  const [allMenus, promotions] = await Promise.all([
    findBusinessMenus(establishmentId),
    // Si fallan las promociones, la carta se muestra igual.
    findEstablishmentPublicPromotions(establishmentId).catch((error: unknown) => {
      console.error("Could not load menu promotions:", error);
      return [];
    }),
  ]);
  const menus = publicMenus(allMenus);
  let menu = menus.find(({ id }) => id === carta) ?? (menus.length === 1 ? menus[0] : undefined);
  const hidden = allMenus.find(({ id, content }) => id === carta && id !== menu?.id && content !== "empty"
    && !menus.some((entry) => entry.id === id));
  const previewing = !!hidden && await canManageEstablishment(establishmentId);
  if (previewing) menu = hidden;

  if (!menu && menus.length > 1) return (
    <main className="min-h-screen bg-background">
      <BusinessEventTracker establishmentId={establishmentId} eventType="menu_view" />
      <MenuChooser businessName={business.name} menus={menus}
        promotionCounts={menus.map(({ id }) => promotionsForMenu(promotions, id).length)} />
    </main>
  );

  const menuId = menu?.id ?? establishmentId;
  const switcher = !previewing && menus.length > 1;
  const admin = createAdminClient();
  const { data: original } = await admin.from("business_menu_files").select("paths,is_active")
    .eq("menu_id", menuId).maybeSingle<{ paths: string[]; is_active: boolean }>();
  const items = !menu || original?.is_active ? [] : await findBusinessMenuItems(establishmentId, menuId);
  const paths = menu && original?.is_active ? original.paths : [];
  const urls = paths.map((path) => supabase.storage.from(menuFilesBucket).getPublicUrl(path).data.publicUrl);
  const { data: menuDesign } = items.length ? await admin.from("business_menu_designs").select("published")
    .eq("menu_id", menuId).maybeSingle<{ published: BusinessMenuDesign | null }>()
    : { data: null };

  return (
    <main className="min-h-screen bg-background" style={switcher ? { "--menu-bar-height": "60px" } as CSSProperties : undefined}>
      {previewing ? (
        <p className="bg-amber-100 px-4 py-3 text-center text-sm font-semibold text-amber-900">
          Vista previa de «{menu?.name}». Está oculta: solo la ve quien administra el negocio.
        </p>
      ) : (
        <BusinessEventTracker
          establishmentId={establishmentId}
          eventType="menu_view"
        />
      )}
      {switcher && <MenuSwitcher menus={menus} selectedId={menuId} />}
      {menu && <MenuPromotions promotions={promotionsForMenu(promotions, menuId)} menuId={menuId} />}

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
