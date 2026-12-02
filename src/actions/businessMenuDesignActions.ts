"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import crustaceoMenu from "@/data/crustaceoMenu.json";
import { createCrustaceoMenuDesign, isCrustaceoBusiness } from "@/lib/crustaceoMenuDesign";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { validateMenuDesign, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { findBusinessMenuItems, uploadBusinessMenuImage } from "@/repositories/businessMenuRepository";
import { getEstablishmentImageExtension, validateEstablishmentImage } from "@/utils/establishmentImages";

async function getEditor(id: string) {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [{ data: profile }, { data: member }] = await Promise.all([
    supabase.from("profiles").select("account_status").eq("id", user.id).maybeSingle(),
    supabase.from("establishment_members").select("role").eq("establishment_id", id)
      .eq("user_id", user.id).in("role", ["owner", "manager"]).maybeSingle(),
  ]);
  return member && profile?.account_status === "active" ? supabase : null;
}

export async function saveBusinessMenuDesign(id: string, design: BusinessMenuDesign, publish: boolean) {
  const supabase = await getEditor(id);
  if (!supabase) return { error: "No tenés permiso para editar esta carta." };
  const imageBase = supabase.storage.from("business-menu-images").getPublicUrl(`${id}/design/`).data.publicUrl;
  if (!validateMenuDesign(design, imageBase)) return { error: "Revisá los datos del diseño." };

  const { error } = await createAdminClient().from("business_menu_designs").upsert({
    establishment_id: id,
    draft: design,
    ...(publish === true ? { published: design } : {}),
  });
  if (error) return { error: "No pudimos guardar el diseño." };
  revalidatePath(`/dashboard/menu/${id}/design`);
  if (publish === true) revalidatePath(`/menu/${id}`);
  return { error: null };
}

export async function uploadBusinessMenuDesignImage(id: string, form: FormData) {
  const supabase = await getEditor(id);
  const image = form.get("image");
  if (!supabase || !(image instanceof File)) return { error: "Elegí una imagen válida." };
  const validation = validateEstablishmentImage(image);
  if (!validation.valid) return { error: validation.message };
  const path = `${id}/design/${randomUUID()}.${getEstablishmentImageExtension(image)}`;
  try {
    await uploadBusinessMenuImage(path, image);
    return { url: supabase.storage.from("business-menu-images").getPublicUrl(path).data.publicUrl };
  } catch {
    return { error: "No pudimos subir la imagen." };
  }
}

export async function saveBusinessMenuPrices(id: string, changes: { id: string; price: number | null }[]) {
  if (!(await getEditor(id))) return { error: "No tenés permiso para editar esta carta." };
  if (!Array.isArray(changes) || changes.length < 1 || changes.length > 400 || changes.some((item) =>
    !item || typeof item.id !== "string" || !/^[0-9a-f-]{36}$/i.test(item.id)
    || (item.price !== null && (typeof item.price !== "number" || !Number.isFinite(item.price)
      || item.price < 0 || item.price > 99999999.99))
  )) return { error: "Revisá los precios indicados." };
  const { error } = await createAdminClient().rpc("update_business_menu_prices", { menu_id: id, changes });
  if (error) return { error: "No pudimos guardar los precios. Volvé a cargar la carta e intentá de nuevo." };
  revalidatePath(`/dashboard/menu/${id}`);
  revalidatePath(`/dashboard/menu/${id}/design`);
  revalidatePath(`/menu/${id}`);
  return { error: null };
}

export async function prepareCrustaceoMenu(id: string) {
  const supabase = await getEditor(id);
  if (!supabase) return { error: "No tenés permiso para editar esta carta." };
  const { data: business } = await supabase.from("establishments").select("name").eq("id", id).maybeSingle();
  if (!business?.name || !isCrustaceoBusiness(business.name)) return { error: "Esta carta corresponde al Crustáceo Cascarudo." };

  const design = createCrustaceoMenuDesign();
  const { data: added, error } = await createAdminClient().rpc("prepare_crustaceo_menu", {
    menu_id: id,
    menu_design: design,
    menu_items: crustaceoMenu.items,
  });
  if (error) return { error: "No pudimos preparar la carta." };

  const items = await findBusinessMenuItems(id);
  revalidatePath(`/dashboard/menu/${id}`);
  revalidatePath(`/dashboard/menu/${id}/design`);
  revalidatePath(`/menu/${id}`);
  return { added: Number(added), items, design };
}
