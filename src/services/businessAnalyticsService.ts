import { createClient } from "@/lib/supabase/server";

type EventRow = {
  event_type: "catalog_view" | "whatsapp_click" | "flyer_view" | "menu_view";
  event_date: string;
  flyer_id: string | null;
  catalog_item_id: string | null;
};

export type BusinessAnalytics = {
  catalogViews: number;
  whatsappClicks: number;
  flyerViews: number;
  menuViews: number;
  contactRate: number;
  topProducts: Array<{ id: string; name: string; clicks: number }>;
  topFlyers: Array<{ id: string; title: string; views: number }>;
};

export async function getBusinessAnalytics(establishmentId: string): Promise<BusinessAnalytics> {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - 29);
  const sinceDate = since.toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("business_public_events")
    .select("event_type,event_date,flyer_id,catalog_item_id")
    .eq("establishment_id", establishmentId)
    .gte("event_date", sinceDate)
    .overrideTypes<EventRow[], { merge: false }>();

  if (error) {
    if (error.code === "42P01" || error.message.includes("business_public_events")) {
      return { catalogViews: 0, whatsappClicks: 0, flyerViews: 0, menuViews: 0, contactRate: 0, topProducts: [], topFlyers: [] };
    }
    throw new Error(`Could not load business analytics: ${error.message}`);
  }

  const rows = data ?? [];
  const catalogViews = rows.filter((row) => row.event_type === "catalog_view").length;
  const whatsappClicks = rows.filter((row) => row.event_type === "whatsapp_click").length;
  const flyerViews = rows.filter((row) => row.event_type === "flyer_view").length;
  const menuViews = rows.filter((row) => row.event_type === "menu_view").length;

  const productCounts = new Map<string, number>();
  const flyerCounts = new Map<string, number>();
  for (const row of rows) {
    if (row.event_type === "whatsapp_click" && row.catalog_item_id) {
      productCounts.set(row.catalog_item_id, (productCounts.get(row.catalog_item_id) ?? 0) + 1);
    }
    if (row.event_type === "flyer_view" && row.flyer_id) {
      flyerCounts.set(row.flyer_id, (flyerCounts.get(row.flyer_id) ?? 0) + 1);
    }
  }

  const topProductIds = [...productCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id);
  const topFlyerIds = [...flyerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id);

  const [{ data: products }, { data: flyers }] = await Promise.all([
    topProductIds.length
      ? supabase.from("business_catalog_items").select("id,name").in("id", topProductIds)
      : Promise.resolve({ data: [] as Array<{ id: string; name: string }> }),
    topFlyerIds.length
      ? supabase.from("business_flyers").select("id,title").in("id", topFlyerIds)
      : Promise.resolve({ data: [] as Array<{ id: string; title: string }> }),
  ]);

  const productNames = new Map((products ?? []).map((item) => [item.id, item.name]));
  const flyerTitles = new Map((flyers ?? []).map((item) => [item.id, item.title]));

  return {
    catalogViews,
    whatsappClicks,
    flyerViews,
    menuViews,
    contactRate: catalogViews > 0 ? Math.round((whatsappClicks / catalogViews) * 100) : 0,
    topProducts: topProductIds.map((id) => ({ id, name: productNames.get(id) ?? "Producto", clicks: productCounts.get(id) ?? 0 })),
    topFlyers: topFlyerIds.map((id) => ({ id, title: flyerTitles.get(id) ?? "Folleto", views: flyerCounts.get(id) ?? 0 })),
  };
}
