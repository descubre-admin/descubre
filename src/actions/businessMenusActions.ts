"use server";

import { randomUUID } from "node:crypto";

import { getMenuImporter, menuUuid } from "@/lib/businessMenuImport";
import { menuFilesBucket } from "@/lib/businessMenuFiles";
import {
  adjustMenuPrice,
  maxBusinessMenus,
  menuDashboardPath,
  publicMenus,
} from "@/lib/businessMenus";
import { createAdminClient } from "@/lib/supabase/admin";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";
import type { BusinessMenu } from "@/types/businessMenus";

const imagesBucket = "business-menu-images";
type Admin = ReturnType<typeof createAdminClient>;
type Outcome = { menuId: string; message: string } | { menuId: string; error: string };

function text(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function validName(value: string) {
  return value.length >= 2 && value.length <= 40;
}

/** Comprueba permisos, ejecuta el cambio y devuelve la dirección del panel con el resultado. */
async function changeMenus(
  form: FormData,
  change: (context: { admin: Admin; establishmentId: string; menus: BusinessMenu[]; menu: BusinessMenu }) => Promise<Outcome>,
): Promise<string> {
  const establishmentId = text(form, "establishmentId");
  const editor = await getMenuImporter(establishmentId);
  if (!editor) return "/dashboard/menu";

  let outcome: Outcome = { menuId: establishmentId, error: "No pudimos guardar el cambio. Probá de nuevo." };
  try {
    const menus = await findBusinessMenus(establishmentId);
    const menuId = text(form, "menuId") || establishmentId;
    const menu = menus.find(({ id }) => id === menuId);
    outcome = menu
      ? await change({ admin: createAdminClient(), establishmentId, menus, menu })
      : { menuId: establishmentId, error: "No encontramos esa carta." };
  } catch (error) {
    console.error("Menu change failed", error instanceof Error ? error.message : error);
  }

  const path = menuDashboardPath(establishmentId, outcome.menuId);
  const result = new URLSearchParams("error" in outcome ? { error: outcome.error } : { message: outcome.message });
  return `${path}${path.includes("?") ? "&" : "?"}${result}`;
}

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

/** Las copias tienen archivos propios: cambiar o borrar en una carta no afecta a la otra. */
async function copyMenuContent(
  admin: Admin, establishmentId: string, sourceId: string, targetId: string, percent: number,
  copied: { images: string[]; files: string[] },
) {
  const [items, design, file] = await Promise.all([
    admin.from("business_menu_items").select("category,name,description,price,image_path,is_available,display_order")
      .eq("menu_id", sourceId).limit(1000),
    admin.from("business_menu_designs").select("draft,published").eq("menu_id", sourceId).maybeSingle(),
    admin.from("business_menu_files").select("paths,is_active,base_pdf_path,pdf_prices").eq("menu_id", sourceId)
      .maybeSingle<{ paths: string[]; is_active: boolean; base_pdf_path: string | null; pdf_prices: Record<string, string> }>(),
  ]);
  check(items.error ?? design.error ?? file.error);

  const rows = [];
  for (const item of items.data ?? []) {
    const id = randomUUID();
    let imagePath: string | null = null;
    if (item.image_path) {
      const target = `${establishmentId}/${id}/${randomUUID()}.${item.image_path.split(".").pop()}`;
      const { error } = await admin.storage.from(imagesBucket).copy(item.image_path, target);
      // Si la foto original ya no existe, el plato se copia igual.
      if (!error) {
        imagePath = target;
        copied.images.push(target);
      }
    }
    rows.push({
      ...item, id, establishment_id: establishmentId, menu_id: targetId, image_path: imagePath,
      price: adjustMenuPrice(item.price === null ? null : Number(item.price), percent),
    });
  }
  if (rows.length) check((await admin.from("business_menu_items").insert(rows)).error);

  if (design.data) {
    check((await admin.from("business_menu_designs")
      .insert({ ...design.data, menu_id: targetId, establishment_id: establishmentId })).error);
  }

  if (file.data) {
    const batch = randomUUID();
    const sources = [...new Set([...file.data.paths, ...(file.data.base_pdf_path ? [file.data.base_pdf_path] : [])])];
    const targets = new Map<string, string>();
    for (const [index, source] of sources.entries()) {
      const target = `${establishmentId}/${batch}/${index + 1}.${source.split(".").pop()}`;
      check((await admin.storage.from(menuFilesBucket).copy(source, target)).error);
      copied.files.push(target);
      targets.set(source, target);
    }
    check((await admin.from("business_menu_files").insert({
      ...file.data,
      menu_id: targetId,
      establishment_id: establishmentId,
      paths: file.data.paths.map((path) => targets.get(path)!),
      base_pdf_path: file.data.base_pdf_path ? targets.get(file.data.base_pdf_path)! : null,
    })).error);
  }
}

export async function createBusinessMenuAction(form: FormData) {
  return changeMenus(form, async ({ admin, establishmentId, menus, menu }) => {
    const name = text(form, "name");
    const buttonLabel = text(form, "buttonLabel");
    const sourceId = text(form, "sourceId");
    const direction = text(form, "priceChange");
    const amount = Number(text(form, "percent").replace(",", ".") || 0);
    const stay = menu.id;

    if (!validName(name) || !validName(buttonLabel)) {
      return { menuId: stay, error: "El nombre y el texto del botón tienen que tener entre 2 y 40 letras." };
    }
    if (menus.length >= maxBusinessMenus) return { menuId: stay, error: `Podés tener hasta ${maxBusinessMenus} cartas.` };
    if (menus.some((entry) => entry.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"))) {
      return { menuId: stay, error: `Ya tenés una carta que se llama ${name}.` };
    }
    if (sourceId && (!menuUuid.test(sourceId) || !menus.some(({ id }) => id === sourceId))) {
      return { menuId: stay, error: "No encontramos la carta que querés copiar." };
    }
    const percent = direction === "up" ? amount : direction === "down" ? -amount : 0;
    if (sourceId && direction !== "same" && (!Number.isFinite(amount) || amount <= 0 || amount > (direction === "down" ? 90 : 300))) {
      return { menuId: stay, error: "Revisá el porcentaje: podés bajar hasta 90 % o subir hasta 300 %." };
    }

    // La carta principal de un negocio nuevo todavía puede no tener su fila.
    check((await admin.from("business_menus").upsert(
      { id: establishmentId, establishment_id: establishmentId }, { onConflict: "id", ignoreDuplicates: true },
    )).error);

    // Nace oculta: el dueño revisa los precios antes de que la vean sus clientes.
    const id = randomUUID();
    check((await admin.from("business_menus").insert({
      id, establishment_id: establishmentId, name, button_label: buttonLabel, is_visible: false, display_order: menus.length,
    })).error);

    const copied = { images: [] as string[], files: [] as string[] };
    try {
      if (sourceId) await copyMenuContent(admin, establishmentId, sourceId, id, percent, copied);
    } catch (error) {
      await admin.from("business_menus").delete().eq("id", id);
      if (copied.images.length) await admin.storage.from(imagesBucket).remove(copied.images);
      if (copied.files.length) await admin.storage.from(menuFilesBucket).remove(copied.files);
      throw error;
    }
    return { menuId: id, message: `Creamos la carta ${name}. Está oculta: revisala y después tocá «Mostrar a los clientes».` };
  });
}

export async function renameBusinessMenuAction(form: FormData) {
  return changeMenus(form, async ({ admin, establishmentId, menus, menu }) => {
    const name = text(form, "name");
    const buttonLabel = text(form, "buttonLabel");
    if (!validName(name) || !validName(buttonLabel)) {
      return { menuId: menu.id, error: "El nombre y el texto del botón tienen que tener entre 2 y 40 letras." };
    }
    if (menus.some((entry) => entry.id !== menu.id && entry.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"))) {
      return { menuId: menu.id, error: `Ya tenés una carta que se llama ${name}.` };
    }
    check((await admin.from("business_menus").update({ name, button_label: buttonLabel })
      .eq("id", menu.id).eq("establishment_id", establishmentId)).error);
    return { menuId: menu.id, message: "Nombres guardados." };
  });
}

export async function setBusinessMenuVisibilityAction(form: FormData) {
  return changeMenus(form, async ({ admin, establishmentId, menus, menu }) => {
    const visible = text(form, "visible") === "true";
    if (visible && menu.content === "empty") {
      return { menuId: menu.id, error: "Esta carta está vacía. Agregá platos o subí un archivo antes de mostrarla." };
    }
    if (!visible && !publicMenus(menus).some(({ id }) => id !== menu.id)) {
      return { menuId: menu.id, error: "No podés ocultar la única carta que ven tus clientes." };
    }
    check((await admin.from("business_menus").update({ is_visible: visible })
      .eq("id", menu.id).eq("establishment_id", establishmentId)).error);
    return { menuId: menu.id, message: visible ? "Tus clientes ya pueden ver esta carta." : "Ocultamos la carta. Podés seguir editándola." };
  });
}

export async function deleteBusinessMenuAction(form: FormData) {
  return changeMenus(form, async ({ admin, establishmentId, menus, menu }) => {
    if (menu.isMain) return { menuId: menu.id, error: "La carta principal no se puede borrar. Podés ocultarla." };
    if (publicMenus([menu]).length && publicMenus(menus).length === 1) {
      return { menuId: menu.id, error: "Es la única carta que ven tus clientes. Mostrá otra antes de borrarla." };
    }

    const [items, file] = await Promise.all([
      admin.from("business_menu_items").select("image_path").eq("menu_id", menu.id).not("image_path", "is", null),
      admin.from("business_menu_files").select("paths,base_pdf_path").eq("menu_id", menu.id)
        .maybeSingle<{ paths: string[]; base_pdf_path: string | null }>(),
    ]);
    check(items.error ?? file.error);
    check((await admin.from("business_menus").delete().eq("id", menu.id).eq("establishment_id", establishmentId)).error);

    const images = (items.data ?? []).map(({ image_path }) => image_path as string);
    const files = file.data ? [...new Set([...file.data.paths, ...(file.data.base_pdf_path ? [file.data.base_pdf_path] : [])])] : [];
    const cleanup = await Promise.all([
      images.length ? admin.storage.from(imagesBucket).remove(images) : null,
      files.length ? admin.storage.from(menuFilesBucket).remove(files) : null,
    ]);
    cleanup.forEach((result) => result?.error && console.error("Menu storage cleanup failed", result.error.message));
    return { menuId: establishmentId, message: `Borramos la carta ${menu.name}.` };
  });
}
