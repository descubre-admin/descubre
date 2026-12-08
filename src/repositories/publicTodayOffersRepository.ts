import { createClient } from "@/lib/supabase/server";

export type PublicTodayOffer = {
  id: string;
  catalogItemId: string;
  productName: string;
  imageUrl: string | null;
  regularPrice: number | null;
  offerPrice: number;
  endsAt: string;
  businessName: string;
  businessHref: string;
  category: string | null;
};

type Row = {
  id: string;
  catalog_item_id: string;
  offer_price: number;
  ends_at: string;
  business_catalog_items: {
    name: string;
    price: number | null;
    image_path: string | null;
    category_override: string | null;
    master_products: { category: string | null; image_path: string | null } | { category: string | null; image_path: string | null }[] | null;
  } | null;
  establishments: {
    name: string;
    slug: string;
    cities: { slug: string } | { slug: string }[] | null;
  } | null;
};

export async function findPublicTodayOffers(): Promise<PublicTodayOffer[]> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase.from("business_catalog_offers")
    .select(`id,catalog_item_id,offer_price,ends_at,
      business_catalog_items(name,price,image_path,category_override,master_products(category,image_path)),
      establishments!inner(name,slug,cities!inner(slug))`)
    .eq("establishments.status", "published")
    .eq("establishments.cities.is_active", true)
    .eq("establishments.cities.is_public", true)
    .eq("is_active", true).lte("starts_at", now).gte("ends_at", now)
    .order("ends_at", { ascending: true })
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Could not load today offers: ${error.message}`);

  return (data ?? []).flatMap((row) => {
    const item = row.business_catalog_items;
    const business = row.establishments;
    if (!item || !business) return [];
    const master = Array.isArray(item.master_products) ? item.master_products[0] ?? null : item.master_products;
    const city = Array.isArray(business.cities) ? business.cities[0] ?? null : business.cities;
    const imageUrl = item.image_path
      ? supabase.storage.from("business-catalog-images").getPublicUrl(item.image_path).data.publicUrl
      : master?.image_path
        ? supabase.storage.from("master-product-images").getPublicUrl(master.image_path).data.publicUrl
        : null;
    return [{
      id: row.id,
      catalogItemId: row.catalog_item_id,
      productName: item.name,
      imageUrl,
      regularPrice: item.price === null ? null : Number(item.price),
      offerPrice: Number(row.offer_price),
      endsAt: row.ends_at,
      businessName: business.name,
      businessHref: city ? `/${city.slug}/businesses/${business.slug}` : "/businesses",
      category: item.category_override || master?.category || null,
    }];
  });
}
