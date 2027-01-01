"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { validateMenuDesign, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { menuUuid } from "@/lib/businessMenuImport";
import { menuBelongsToBusiness } from "@/repositories/businessMenusRepository";
import { uploadBusinessMenuImage } from "@/repositories/businessMenuRepository";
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

export async function saveBusinessMenuDesign(id: string, menuId: string, design: BusinessMenuDesign, publish: boolean) {
  const supabase = await getEditor(id);
  if (!supabase || typeof menuId !== "string" || !menuUuid.test(menuId) || !(await menuBelongsToBusiness(id, menuId))) {
    return { error: "No tenés permiso para editar esta carta." };
  }
  const imageBase = supabase.storage.from("business-menu-images").getPublicUrl(`${id}/design/`).data.publicUrl;
  if (!validateMenuDesign(design, imageBase)) return { error: "Revisá los datos del diseño." };

  const { error } = await createAdminClient().from("business_menu_designs").upsert({
    menu_id: menuId,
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
