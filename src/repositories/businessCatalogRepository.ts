import { createClient } from "@/lib/supabase/server";
import type {
  BusinessCatalogItem,
  BusinessCatalogItemInput,
} from "@/types/businessCatalog";

export const BUSINESS_CATALOG_IMAGE_BUCKET = "business-catalog-images";

type BusinessCatalogRow = {
  id: string;
  establishment_id: string;
  name: string;
  description: string | null;
  price: number | null;
  currency_code: string;
  image_path: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

const SELECT = `
  id,
  establishment_id,
  name,
  description,
  price,
  currency_code,
  image_path,
  is_active,
  display_order,
  created_at,
  updated_at
`;

function mapRow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  row: BusinessCatalogRow,
): BusinessCatalogItem {
  const imageUrl = row.image_path
    ? supabase.storage.from(BUSINESS_CATALOG_IMAGE_BUCKET).getPublicUrl(row.image_path).data.publicUrl
    : null;

  return {
    id: row.id,
    establishmentId: row.establishment_id,
    name: row.name,
    description: row.description,
    price: row.price,
    currencyCode: row.currency_code,
    imagePath: row.image_path,
    imageUrl,
    isActive: row.is_active,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findPublicBusinessCatalogItems(
  establishmentId: string,
): Promise<BusinessCatalogItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_catalog_items")
    .select(SELECT)
    .eq("establishment_id", establishmentId)
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true })
    .overrideTypes<BusinessCatalogRow[], { merge: false }>();

  if (error) {
    // Keeps the public site working while the migration is being applied.
    if (error.code === "42P01" || error.message.includes("business_catalog_items")) {
      console.warn("Business catalog table is not available yet.");
      return [];
    }
    throw new Error(`Could not load public business catalog: ${error.message}`);
  }

  return (data ?? []).map((row) => mapRow(supabase, row));
}

export async function findManagedBusinessCatalogItems(
  establishmentId: string,
): Promise<BusinessCatalogItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_catalog_items")
    .select(SELECT)
    .eq("establishment_id", establishmentId)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true })
    .overrideTypes<BusinessCatalogRow[], { merge: false }>();

  if (error) {
    throw new Error(`Could not load business catalog: ${error.message}`);
  }

  return (data ?? []).map((row) => mapRow(supabase, row));
}

export async function findBusinessCatalogItem(
  itemId: string,
): Promise<BusinessCatalogItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_catalog_items")
    .select(SELECT)
    .eq("id", itemId)
    .maybeSingle()
    .overrideTypes<BusinessCatalogRow | null, { merge: false }>();

  if (error) {
    throw new Error(`Could not load business catalog item: ${error.message}`);
  }

  return data ? mapRow(supabase, data) : null;
}

export async function createBusinessCatalogItem(
  input: BusinessCatalogItemInput,
): Promise<BusinessCatalogItem> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_catalog_items")
    .insert({
      establishment_id: input.establishmentId,
      name: input.name,
      description: input.description || null,
      price: input.price ?? null,
      currency_code: input.currencyCode,
      is_active: input.isActive,
      display_order: input.displayOrder,
    })
    .select(SELECT)
    .single()
    .overrideTypes<BusinessCatalogRow, { merge: false }>();

  if (error) {
    throw new Error(`Could not create business catalog item: ${error.message}`);
  }

  return mapRow(supabase, data);
}

export async function updateBusinessCatalogItem(
  itemId: string,
  input: Omit<BusinessCatalogItemInput, "establishmentId">,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("business_catalog_items")
    .update({
      name: input.name,
      description: input.description || null,
      price: input.price ?? null,
      currency_code: input.currencyCode,
      is_active: input.isActive,
      display_order: input.displayOrder,
    })
    .eq("id", itemId);

  if (error) {
    throw new Error(`Could not update business catalog item: ${error.message}`);
  }
}

export async function setBusinessCatalogImagePath(
  itemId: string,
  imagePath: string | null,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("business_catalog_items")
    .update({ image_path: imagePath })
    .eq("id", itemId);

  if (error) {
    throw new Error(`Could not save business catalog image: ${error.message}`);
  }
}

export async function deleteBusinessCatalogItem(itemId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("business_catalog_items").delete().eq("id", itemId);
  if (error) {
    throw new Error(`Could not delete business catalog item: ${error.message}`);
  }
}

export async function uploadBusinessCatalogImage(
  path: string,
  image: File,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(BUSINESS_CATALOG_IMAGE_BUCKET)
    .upload(path, image, { upsert: true, contentType: image.type });
  if (error) {
    throw new Error(`Could not upload business catalog image: ${error.message}`);
  }
}

export async function removeBusinessCatalogImage(path: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUSINESS_CATALOG_IMAGE_BUCKET).remove([path]);
  if (error) {
    throw new Error(`Could not remove business catalog image: ${error.message}`);
  }
}
