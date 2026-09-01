import { createClient } from "@/lib/supabase/server";
import type { BusinessCatalogOffer } from "@/types/businessCatalogOffer";

type OfferRow = {
  id: string;
  catalog_item_id: string;
  establishment_id: string;
  offer_price: number;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
};

function mapRow(row: OfferRow): BusinessCatalogOffer {
  return {
    id: row.id,
    catalogItemId: row.catalog_item_id,
    establishmentId: row.establishment_id,
    offerPrice: Number(row.offer_price),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    isActive: row.is_active,
  };
}

export async function findManagedCatalogOffers(establishmentId: string): Promise<BusinessCatalogOffer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("business_catalog_offers")
    .select("id,catalog_item_id,establishment_id,offer_price,starts_at,ends_at,is_active")
    .eq("establishment_id", establishmentId)
    .overrideTypes<OfferRow[], { merge: false }>();
  if (error) throw new Error(`Could not load catalog offers: ${error.message}`);
  return (data ?? []).map(mapRow);
}

export async function upsertCatalogOffer(input: {
  catalogItemId: string;
  establishmentId: string;
  offerPrice: number;
  startsAt: string;
  endsAt: string;
}): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("business_catalog_offers").upsert({
    catalog_item_id: input.catalogItemId,
    establishment_id: input.establishmentId,
    offer_price: input.offerPrice,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    is_active: true,
    updated_at: new Date().toISOString(),
  }, { onConflict: "catalog_item_id" });
  if (error) throw new Error(`Could not save catalog offer: ${error.message}`);
}

export async function deactivateCatalogOffer(catalogItemId: string, establishmentId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("business_catalog_offers")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("catalog_item_id", catalogItemId).eq("establishment_id", establishmentId);
  if (error) throw new Error(`Could not deactivate catalog offer: ${error.message}`);
}
