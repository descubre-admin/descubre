import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { BusinessMenuItem } from "@/types/businessMenu";

type Row = {
  id: string;
  establishment_id: string;
  category: string;
  name: string;
  description: string | null;
  price: number | null;
  image_path: string | null;
  is_available: boolean;
  display_order: number;
};

function mapRow(
  row: Row,
  publicUrl: (path: string) => string,
): BusinessMenuItem {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    category: row.category,
    name: row.name,
    description: row.description,
    price: row.price === null ? null : Number(row.price),
    imagePath: row.image_path,
    imageUrl: row.image_path ? publicUrl(row.image_path) : null,
    isAvailable: row.is_available,
    displayOrder: row.display_order,
  };
}

function menuImagePublicUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string,
): string {
  return supabase.storage
    .from("business-menu-images")
    .getPublicUrl(path).data.publicUrl;
}

export async function findBusinessMenuItems(
  establishmentId: string,
): Promise<BusinessMenuItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("business_menu_items")
    .select(
      "id,establishment_id,category,name,description,price,image_path,is_available,display_order",
    )
    .eq("establishment_id", establishmentId)
    .order("category")
    .order("display_order")
    .overrideTypes<Row[], { merge: false }>();

  if (error) {
    throw new Error(`Could not load menu: ${error.message}`);
  }

  return (data ?? []).map((row) =>
    mapRow(row, (path) => menuImagePublicUrl(supabase, path)),
  );
}

export async function findBusinessMenuItem(
  id: string,
  establishmentId: string,
): Promise<BusinessMenuItem | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("business_menu_items")
    .select(
      "id,establishment_id,category,name,description,price,image_path,is_available,display_order",
    )
    .eq("id", id)
    .eq("establishment_id", establishmentId)
    .maybeSingle()
    .overrideTypes<Row | null, { merge: false }>();

  if (error) {
    throw new Error(`Could not load menu item: ${error.message}`);
  }

  return data
    ? mapRow(data, (path) => menuImagePublicUrl(supabase, path))
    : null;
}

export async function createBusinessMenuItem(
  input: Omit<BusinessMenuItem, "id" | "imagePath" | "imageUrl">,
): Promise<string> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("business_menu_items")
    .insert({
      establishment_id: input.establishmentId,
      category: input.category,
      name: input.name,
      description: input.description,
      price: input.price,
      is_available: input.isAvailable,
      display_order: input.displayOrder,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(
      `Could not create menu item: ${error?.message ?? "unknown"}`,
    );
  }

  return data.id as string;
}

export async function updateBusinessMenuItem(
  id: string,
  establishmentId: string,
  input: {
    category: string;
    description: string | null;
    imagePath?: string;
  },
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("business_menu_items")
    .update({
      category: input.category,
      description: input.description,
      ...(input.imagePath !== undefined
        ? { image_path: input.imagePath }
        : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("establishment_id", establishmentId);

  if (error) {
    throw new Error(`Could not update menu item: ${error.message}`);
  }
}

export async function setBusinessMenuItemAvailability(
  id: string,
  establishmentId: string,
  available: boolean,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("business_menu_items")
    .update({
      is_available: available,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("establishment_id", establishmentId);

  if (error) {
    throw new Error(`Could not update menu availability: ${error.message}`);
  }
}

export async function setBusinessMenuItemImage(
  id: string,
  establishmentId: string,
  imagePath: string | null,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("business_menu_items")
    .update({
      image_path: imagePath,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("establishment_id", establishmentId);

  if (error) {
    throw new Error(`Could not save menu image: ${error.message}`);
  }
}

export async function deleteBusinessMenuItem(
  id: string,
  establishmentId: string,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("business_menu_items")
    .delete()
    .eq("id", id)
    .eq("establishment_id", establishmentId);

  if (error) {
    throw new Error(`Could not delete menu item: ${error.message}`);
  }
}

export async function uploadBusinessMenuImage(
  path: string,
  file: File,
  upsert = false,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage
    .from("business-menu-images")
    .upload(path, file, {
      upsert,
      contentType: file.type,
      cacheControl: "31536000",
    });

  if (error) {
    throw new Error(`Could not upload menu image: ${error.message}`);
  }
}

export async function deleteBusinessMenuImage(
  path: string | null | undefined,
): Promise<void> {
  if (!path) return;

  const supabase = await createClient();
  const { error } = await supabase.storage
    .from("business-menu-images")
    .remove([path]);

  if (error) {
    throw new Error(`Could not delete menu image: ${error.message}`);
  }
}

export async function hasPublicBusinessMenu(establishmentId: string): Promise<boolean> {
  const supabase = await createClient();
  const [items, file] = await Promise.all([
    supabase.from("business_menu_items").select("id").eq("establishment_id", establishmentId)
      .limit(1).maybeSingle(),
    createAdminClient().from("business_menu_files").select("establishment_id")
      .eq("establishment_id", establishmentId).eq("is_active", true).maybeSingle(),
  ]);
  return !!(items.data || file.data);
}
