import { createClient } from "@/lib/supabase/server";
import type { BusinessFlyer, BusinessFlyerDetail, BusinessFlyerStatus, BusinessFlyerTemplate } from "@/types/businessFlyer";

type FlyerCatalogRelation = {
  name: string;
  image_path: string | null;
};

type FlyerItemRow = {
  id: string;
  catalog_item_id: string;
  regular_price: number | string | null;
  offer_price: number | string | null;
  display_order: number;
  business_catalog_items: FlyerCatalogRelation | FlyerCatalogRelation[] | null;
};

type FlyerRow = {
  id: string;
  establishment_id: string;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  status: BusinessFlyerStatus;
  template_key: BusinessFlyerTemplate;
  created_at: string;
  updated_at: string;
  business_flyer_items: { count: number }[] | null;
};

function mapRow(row: FlyerRow): BusinessFlyer {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    title: row.title,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    templateKey: row.template_key,
    itemCount: row.business_flyer_items?.[0]?.count ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findBusinessFlyers(establishmentId: string): Promise<BusinessFlyer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_flyers")
    .select("id, establishment_id, title, starts_at, ends_at, status, template_key, created_at, updated_at, business_flyer_items(count)")
    .eq("establishment_id", establishmentId)
    .order("created_at", { ascending: false })
    .overrideTypes<FlyerRow[], { merge: false }>();
  if (error) throw new Error(`Could not load business flyers: ${error.message}`);
  return (data ?? []).map(mapRow);
}

export async function createBusinessFlyer(input: {
  establishmentId: string;
  title: string;
  startsAt?: string | null;
  endsAt?: string | null;
  createdBy: string;
}): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_flyers")
    .insert({
      establishment_id: input.establishmentId,
      title: input.title,
      starts_at: input.startsAt || null,
      ends_at: input.endsAt || null,
      created_by: input.createdBy,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`Could not create business flyer: ${error?.message ?? "unknown error"}`);
  return data.id as string;
}

export async function addBusinessFlyerItems(
  flyerId: string,
  items: Array<{ catalogItemId: string; regularPrice: number | null; offerPrice: number | null; displayOrder: number }>,
): Promise<void> {
  if (items.length === 0) return;
  const supabase = await createClient();
  const { error } = await supabase.from("business_flyer_items").insert(
    items.map((item) => ({
      flyer_id: flyerId,
      catalog_item_id: item.catalogItemId,
      regular_price: item.regularPrice,
      offer_price: item.offerPrice,
      display_order: item.displayOrder,
    })),
  );
  if (error) throw new Error(`Could not add flyer items: ${error.message}`);
}

export async function findBusinessFlyerDetail(
  flyerId: string,
  establishmentId: string,
): Promise<BusinessFlyerDetail | null> {
  const supabase = await createClient();
  const { data: flyer, error } = await supabase
    .from("business_flyers")
    .select("id, establishment_id, title, starts_at, ends_at, status, template_key, created_at, updated_at, business_flyer_items(count)")
    .eq("id", flyerId)
    .eq("establishment_id", establishmentId)
    .maybeSingle()
    .overrideTypes<FlyerRow | null, { merge: false }>();
  if (error) throw new Error(`Could not load business flyer: ${error.message}`);
  if (!flyer) return null;

  const { data: itemRows, error: itemsError } = await supabase
    .from("business_flyer_items")
    .select("id, catalog_item_id, regular_price, offer_price, display_order, business_catalog_items(name, image_path)")
    .eq("flyer_id", flyerId)
    .order("display_order", { ascending: true })
    .overrideTypes<FlyerItemRow[], { merge: false }>();
  if (itemsError) throw new Error(`Could not load flyer items: ${itemsError.message}`);

  const items = (itemRows ?? []).map((row) => {
    const catalog = Array.isArray(row.business_catalog_items) ? row.business_catalog_items[0] : row.business_catalog_items;
    const imageUrl = catalog?.image_path
      ? supabase.storage.from("business-catalog-images").getPublicUrl(catalog.image_path).data.publicUrl
      : null;
    return {
      id: row.id as string,
      catalogItemId: row.catalog_item_id as string,
      name: (catalog?.name ?? "Producto") as string,
      imageUrl,
      regularPrice: row.regular_price === null ? null : Number(row.regular_price),
      offerPrice: row.offer_price === null ? null : Number(row.offer_price),
      displayOrder: row.display_order as number,
    };
  });

  return { ...mapRow(flyer), items };
}

export async function setBusinessFlyerStatus(
  flyerId: string,
  establishmentId: string,
  status: BusinessFlyerStatus,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("business_flyers")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", flyerId)
    .eq("establishment_id", establishmentId);
  if (error) throw new Error(`Could not update flyer status: ${error.message}`);
}

export async function findPublicBusinessFlyerDetail(
  flyerId: string,
): Promise<BusinessFlyerDetail | null> {
  const supabase = await createClient();
  const { data: flyer, error } = await supabase
    .from("business_flyers")
    .select("id, establishment_id, title, starts_at, ends_at, status, template_key, created_at, updated_at, business_flyer_items(count)")
    .eq("id", flyerId)
    .eq("status", "published")
    .maybeSingle()
    .overrideTypes<FlyerRow | null, { merge: false }>();
  if (error) throw new Error(`Could not load public flyer: ${error.message}`);
  if (!flyer) return null;

  const { data: itemRows, error: itemsError } = await supabase
    .from("business_flyer_items")
    .select("id, catalog_item_id, regular_price, offer_price, display_order, business_catalog_items(name, image_path)")
    .eq("flyer_id", flyerId)
    .order("display_order", { ascending: true })
    .overrideTypes<FlyerItemRow[], { merge: false }>();
  if (itemsError) throw new Error(`Could not load public flyer items: ${itemsError.message}`);

  const items = (itemRows ?? []).map((row) => {
    const catalog = Array.isArray(row.business_catalog_items) ? row.business_catalog_items[0] : row.business_catalog_items;
    const imageUrl = catalog?.image_path
      ? supabase.storage.from("business-catalog-images").getPublicUrl(catalog.image_path).data.publicUrl
      : null;
    return {
      id: row.id as string,
      catalogItemId: row.catalog_item_id as string,
      name: (catalog?.name ?? "Producto") as string,
      imageUrl,
      regularPrice: row.regular_price === null ? null : Number(row.regular_price),
      offerPrice: row.offer_price === null ? null : Number(row.offer_price),
      displayOrder: row.display_order as number,
    };
  });
  return { ...mapRow(flyer), items };
}

export async function updateBusinessFlyer(
  flyerId: string,
  establishmentId: string,
  input: { title: string; startsAt: string | null; endsAt: string | null; templateKey?: BusinessFlyerTemplate },
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("business_flyers")
    .update({
      title: input.title,
      starts_at: input.startsAt,
      ends_at: input.endsAt,
      ...(input.templateKey ? { template_key: input.templateKey } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", flyerId)
    .eq("establishment_id", establishmentId);
  if (error) throw new Error(`Could not update flyer: ${error.message}`);
}

export async function replaceBusinessFlyerItems(
  flyerId: string,
  items: Array<{ catalogItemId: string; regularPrice: number | null; offerPrice: number | null; displayOrder: number }>,
): Promise<void> {
  const supabase = await createClient();
  const { error: deleteError } = await supabase
    .from("business_flyer_items")
    .delete()
    .eq("flyer_id", flyerId);
  if (deleteError) throw new Error(`Could not replace flyer items: ${deleteError.message}`);
  await addBusinessFlyerItems(flyerId, items);
}
