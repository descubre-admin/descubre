import { createClient } from "@/lib/supabase/server";
import type { MasterProduct, MasterProductInput } from "@/types/masterProduct";

export const MASTER_PRODUCT_IMAGE_BUCKET = "master-product-images";

type MasterProductRow = {
  id: string;
  name: string;
  normalized_name: string;
  brand: string | null;
  presentation: string | null;
  description: string | null;
  category: string | null;
  image_path: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

const SELECT = `
  id,
  name,
  normalized_name,
  brand,
  presentation,
  description,
  category,
  image_path,
  is_active,
  created_at,
  updated_at
`;

export function normalizeProductName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function mapRow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  row: MasterProductRow,
): MasterProduct {
  const imageUrl = row.image_path
    ? supabase.storage.from(MASTER_PRODUCT_IMAGE_BUCKET).getPublicUrl(row.image_path).data.publicUrl
    : null;

  return {
    id: row.id,
    name: row.name,
    normalizedName: row.normalized_name,
    brand: row.brand,
    presentation: row.presentation,
    description: row.description,
    category: row.category,
    imagePath: row.image_path,
    imageUrl,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function searchMasterProducts(query: string, limit = 12): Promise<MasterProduct[]> {
  const normalized = normalizeProductName(query);
  if (normalized.length < 2) return [];

  const supabase = await createClient();
  const tokens = normalized.split(" ").filter(Boolean);
  let request = supabase
    .from("master_products")
    .select(SELECT)
    .eq("is_active", true)
    .limit(limit);

  for (const token of tokens.slice(0, 5)) {
    request = request.ilike("normalized_name", `%${token}%`);
  }

  const { data, error } = await request
    .order("name", { ascending: true })
    .overrideTypes<MasterProductRow[], { merge: false }>();

  if (error) {
    if (error.code === "42P01" || error.message.includes("master_products")) return [];
    throw new Error(`Could not search master products: ${error.message}`);
  }

  return (data ?? []).map((row) => mapRow(supabase, row));
}

export async function findMasterProduct(productId: string): Promise<MasterProduct | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_products")
    .select(SELECT)
    .eq("id", productId)
    .eq("is_active", true)
    .maybeSingle()
    .overrideTypes<MasterProductRow | null, { merge: false }>();

  if (error) throw new Error(`Could not load master product: ${error.message}`);
  return data ? mapRow(supabase, data) : null;
}

export async function findOrCreateMasterProduct(
  input: MasterProductInput,
  userId: string,
): Promise<{ product: MasterProduct; created: boolean }> {
  const supabase = await createClient();
  const normalizedName = normalizeProductName([input.name, input.brand, input.presentation].filter(Boolean).join(" "));

  const { data: existing, error: existingError } = await supabase
    .from("master_products")
    .select(SELECT)
    .eq("normalized_name", normalizedName)
    .eq("is_active", true)
    .maybeSingle()
    .overrideTypes<MasterProductRow | null, { merge: false }>();

  if (existingError) throw new Error(`Could not search master product: ${existingError.message}`);
  if (existing) return { product: mapRow(supabase, existing), created: false };

  const { data, error } = await supabase
    .from("master_products")
    .insert({
      name: input.name,
      normalized_name: normalizedName,
      brand: input.brand || null,
      presentation: input.presentation || null,
      description: input.description || null,
      category: input.category || null,
      created_by: userId,
    })
    .select(SELECT)
    .single()
    .overrideTypes<MasterProductRow, { merge: false }>();

  if (error) {
    if (error.code === "23505") {
      const { data: raced } = await supabase
        .from("master_products")
        .select(SELECT)
        .eq("normalized_name", normalizedName)
        .eq("is_active", true)
        .single()
        .overrideTypes<MasterProductRow, { merge: false }>();
      if (raced) return { product: mapRow(supabase, raced), created: false };
    }
    throw new Error(`Could not create master product: ${error.message}`);
  }

  return { product: mapRow(supabase, data), created: true };
}

export async function setMasterProductImagePath(
  productId: string,
  imagePath: string,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("master_products")
    .update({ image_path: imagePath })
    .eq("id", productId);

  if (error) throw new Error(`Could not save master product image: ${error.message}`);
}

export async function uploadMasterProductImage(path: string, image: File): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(MASTER_PRODUCT_IMAGE_BUCKET)
    .upload(path, image, { upsert: false, contentType: image.type });

  if (error) throw new Error(`Could not upload master product image: ${error.message}`);
}
