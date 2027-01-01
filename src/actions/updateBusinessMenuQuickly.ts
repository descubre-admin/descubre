"use server";

import { revalidatePath } from "next/cache";
import { getMenuImporter, menuUuid } from "@/lib/businessMenuImport";
import { createAdminClient } from "@/lib/supabase/admin";
import { menuBelongsToBusiness } from "@/repositories/businessMenusRepository";

type Change = { id: string; name?: string; price?: number | null };

function validChange(change: Change) {
  return !!change && typeof change.id === "string" && menuUuid.test(change.id)
    && (change.name !== undefined || change.price !== undefined)
    && (change.name === undefined || (typeof change.name === "string" &&
      change.name.trim().length >= 2 && change.name.trim().length <= 120))
    && (change.price === undefined || change.price === null ||
      (typeof change.price === "number" && Number.isFinite(change.price) && change.price >= 0 &&
        change.price <= 99_999_999.99 && Number(change.price.toFixed(2)) === change.price));
}

export async function updateBusinessMenuQuickly(establishmentId: string, menuId: string, changes: Change[]) {
  if (typeof establishmentId !== "string") return { error: "Menú inválido." };
  const editor = await getMenuImporter(establishmentId);
  if (!editor || typeof menuId !== "string" || !menuUuid.test(menuId) || !(await menuBelongsToBusiness(establishmentId, menuId))) return { error: "No tenés permiso para editar esta carta." };
  if (!Array.isArray(changes) || !changes.length || changes.length > 1000 ||
    !changes.every(validChange) || new Set(changes.map(({ id }) => id)).size !== changes.length) {
    return { error: "Revisá los nombres y los precios antes de guardar." };
  }

  const { error } = await createAdminClient().rpc("update_business_menu_names_and_prices", {
    menu_id: menuId,
    changes: changes.map(({ id, name, price }) => ({ id, name: name?.trim(), price })),
  });
  if (error) return { error: "No pudimos guardar los cambios. Volvé a cargar la carta si algún plato fue eliminado." };

  const dashboard = `/dashboard/menu/${establishmentId}`;
  revalidatePath(dashboard);
  revalidatePath(`${dashboard}/design`);
  revalidatePath(`/menu/${establishmentId}`);
  if (editor.city) revalidatePath("/[citySlug]/businesses/[slug]", "page");
  return { error: null };
}
