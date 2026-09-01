import { createClient } from "@/lib/supabase/server";
import type { BusinessMenuItem } from "@/types/businessMenu";

type Row = {
  id: string; establishment_id: string; category: string; name: string;
  description: string | null; price: number | null; image_path: string | null;
  is_available: boolean; display_order: number;
};
function map(row: Row, publicUrl: (path: string) => string): BusinessMenuItem {
  return {
    id: row.id, establishmentId: row.establishment_id, category: row.category,
    name: row.name, description: row.description, price: row.price === null ? null : Number(row.price),
    imagePath: row.image_path, imageUrl: row.image_path ? publicUrl(row.image_path) : null,
    isAvailable: row.is_available, displayOrder: row.display_order,
  };
}
export async function findBusinessMenuItems(establishmentId: string): Promise<BusinessMenuItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("business_menu_items")
    .select("id,establishment_id,category,name,description,price,image_path,is_available,display_order")
    .eq("establishment_id", establishmentId).order("category").order("display_order")
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Could not load menu: ${error.message}`);
  return (data ?? []).map((row) => map(row, (path) => supabase.storage.from("business-menu-images").getPublicUrl(path).data.publicUrl));
}
export async function createBusinessMenuItem(input: Omit<BusinessMenuItem,"id"|"imagePath"|"imageUrl">): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("business_menu_items").insert({
    establishment_id: input.establishmentId, category: input.category, name: input.name,
    description: input.description, price: input.price, is_available: input.isAvailable,
    display_order: input.displayOrder,
  }).select("id").single();
  if (error || !data) throw new Error(`Could not create menu item: ${error?.message ?? "unknown"}`);
  return data.id as string;
}
export async function setBusinessMenuItemAvailability(id: string, establishmentId: string, available: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("business_menu_items").update({ is_available: available, updated_at: new Date().toISOString() }).eq("id",id).eq("establishment_id",establishmentId);
  if (error) throw new Error(`Could not update menu availability: ${error.message}`);
}
export async function setBusinessMenuItemImage(id: string, imagePath: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("business_menu_items").update({ image_path: imagePath }).eq("id",id);
  if (error) throw new Error(`Could not save menu image: ${error.message}`);
}
export async function uploadBusinessMenuImage(path: string, file: File) {
  const supabase = await createClient();
  const { error } = await supabase.storage.from("business-menu-images").upload(path,file,{upsert:false,contentType:file.type,cacheControl:"31536000"});
  if (error) throw new Error(`Could not upload menu image: ${error.message}`);
}
