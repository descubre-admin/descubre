import { defaultMenuButtonLabel, defaultMenuName, publicMenus } from "@/lib/businessMenus";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BusinessMenu } from "@/types/businessMenus";

type Row = { id: string; name: string; button_label: string; is_visible: boolean };

/** Lee con permisos de servicio: quien llama debe comprobar antes el acceso a las cartas ocultas. */
export async function findBusinessMenus(establishmentId: string): Promise<BusinessMenu[]> {
  const admin = createAdminClient();
  const [{ data, error }, { data: files, error: filesError }] = await Promise.all([
    admin.from("business_menus").select("id,name,button_label,is_visible")
      .eq("establishment_id", establishmentId).order("display_order").order("created_at")
      .overrideTypes<Row[], { merge: false }>(),
    admin.from("business_menu_files").select("menu_id").eq("establishment_id", establishmentId).eq("is_active", true),
  ]);
  if (error || filesError) throw new Error(`Could not load menus: ${(error ?? filesError)?.message}`);

  // Un negocio nuevo todavía no tiene la fila de su carta principal.
  const rows = data.some((row) => row.id === establishmentId) ? data
    : [{ id: establishmentId, name: defaultMenuName, button_label: defaultMenuButtonLabel, is_visible: true }, ...data];
  const withFile = new Set((files ?? []).map((file) => file.menu_id as string));

  return Promise.all(rows.map(async (row) => {
    let content: BusinessMenu["content"] = withFile.has(row.id) ? "file" : "empty";
    if (content === "empty") {
      const { data: item, error: itemError } = await admin.from("business_menu_items").select("id")
        .eq("menu_id", row.id).limit(1).maybeSingle();
      if (itemError) throw new Error(`Could not load menu items: ${itemError.message}`);
      if (item) content = "items";
    }
    return {
      id: row.id,
      establishmentId,
      name: row.name,
      buttonLabel: row.button_label,
      isVisible: row.is_visible,
      isMain: row.id === establishmentId,
      content,
    };
  }));
}

export async function hasPublicBusinessMenu(establishmentId: string): Promise<boolean> {
  return publicMenus(await findBusinessMenus(establishmentId)).length > 0;
}

/** Comprueba que la carta sea de ese negocio antes de guardar con permisos de servicio. */
export async function menuBelongsToBusiness(establishmentId: string, menuId: string): Promise<boolean> {
  if (menuId === establishmentId) return true;
  const { data } = await createAdminClient().from("business_menus").select("id")
    .eq("id", menuId).eq("establishment_id", establishmentId).maybeSingle();
  return !!data;
}
