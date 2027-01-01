"use server";

import { revalidatePath } from "next/cache";

import { getMenuImporter, maxImportedMenuItems, menuUuid, type ImportedMenuItem } from "@/lib/businessMenuImport";
import { menuBelongsToBusiness } from "@/repositories/businessMenusRepository";

function validItem(item: ImportedMenuItem) {
  return item && typeof item.id === "string" && menuUuid.test(item.id)
    && typeof item.name === "string" && item.name.trim().length >= 2 && item.name.trim().length <= 120
    && typeof item.category === "string" && item.category.trim().length <= 80
    && typeof item.description === "string" && item.description.trim().length <= 500
    && (item.price === null || (typeof item.price === "number" && Number.isFinite(item.price)
      && item.price >= 0 && item.price <= 99_999_999.99 && Number(item.price.toFixed(2)) === item.price));
}

export async function importBusinessMenuItems(establishmentId: string, menuId: string, items: ImportedMenuItem[]) {
  const editor = await getMenuImporter(establishmentId);
  if (!editor || typeof menuId !== "string" || !menuUuid.test(menuId) || !(await menuBelongsToBusiness(establishmentId, menuId))) return { error: "No tenés acceso a este menú." };
  if (!Array.isArray(items) || !items.length || items.length > maxImportedMenuItems || !items.every(validItem)
    || new Set(items.map((item) => item.id)).size !== items.length) {
    return { error: "Revisá los nombres, las categorías, las descripciones y los precios." };
  }

  const key = (category: string, name: string) =>
    JSON.stringify([category.trim() || "Otros", name.trim()].map((part) => part.normalize("NFC").toLocaleLowerCase("es-AR")));
  const { data: existing, error: readError } = await editor.supabase.from("business_menu_items")
    .select("name,category,display_order").eq("menu_id", menuId)
    .order("display_order", { ascending: false }).limit(1000);
  if (readError) return { error: "No pudimos consultar la carta actual." };
  const seen = new Set((existing ?? []).map((item) => key(item.category, item.name)));
  const fresh = items.filter((item) => {
    const signature = key(item.category, item.name);
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
  const skipped = items.length - fresh.length;
  if (!fresh.length) return { error: null, added: 0, skipped };
  const { error } = await editor.supabase.from("business_menu_items").upsert(fresh.map((item, index) => ({
    id: item.id,
    establishment_id: establishmentId,
    menu_id: menuId,
    name: item.name.trim(),
    category: item.category.trim() || "Otros",
    description: item.description.trim() || null,
    price: item.price,
    display_order: (existing?.[0]?.display_order ?? 0) + index + 1,
    is_available: true,
  })), { onConflict: "id", ignoreDuplicates: true });
  if (error) return { error: "No pudimos guardar los platos. Revisá los datos y volvé a intentar." };

  revalidatePath(`/dashboard/menu/${establishmentId}`);
  revalidatePath(`/dashboard/menu/${establishmentId}/design`);
  revalidatePath(`/menu/${establishmentId}`);
  revalidatePath("/dashboard/qr");
  if (editor.city) revalidatePath("/[citySlug]/businesses/[slug]", "page");
  return { error: null, added: fresh.length, skipped };
}
