"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { saveBusinessWhatsappSettings } from "@/repositories/businessWhatsappSettingsRepository";

type EstablishmentContextRow = {
  id: string;
  slug: string;
  categories: { slug: string } | { slug: string }[] | null;
  cities: { slug: string } | { slug: string }[] | null;
};

function getString(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function requireText(formData: FormData, name: string, label: string, max: number): string {
  const value = getString(formData, name);
  if (!value) throw new Error(`${label} es obligatorio.`);
  if (value.length > max) throw new Error(`${label} es demasiado largo.`);
  return value;
}

async function loadContext(establishmentId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", establishmentId)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle();

  if (!membership) throw new Error("No tenés permisos para administrar este comercio.");

  const { data, error } = await supabase
    .from("establishments")
    .select("id, slug, categories!inner(slug), cities!inner(slug)")
    .eq("id", establishmentId)
    .single()
    .overrideTypes<EstablishmentContextRow, { merge: false }>();

  if (error || !data) throw new Error("No pudimos encontrar el comercio.");

  const category = first(data.categories);
  const city = first(data.cities);
  if (!category || category.slug !== "businesses" || !city) {
    throw new Error("Esta herramienta está disponible para comercios.");
  }

  return { businessSlug: data.slug, citySlug: city.slug };
}

export async function saveBusinessWhatsappSettingsAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  if (!establishmentId) redirect("/dashboard");

  try {
    const context = await loadContext(establishmentId);

    await saveBusinessWhatsappSettings({
      establishmentId,
      option1Label: requireText(formData, "option1Label", "El nombre de la opción 1", 50),
      option1Message: requireText(formData, "option1Message", "El mensaje de la opción 1", 500),
      option2Label: requireText(formData, "option2Label", "El nombre de la opción 2", 50),
      option2Message: requireText(formData, "option2Message", "El mensaje de la opción 2", 500),
      option3Label: requireText(formData, "option3Label", "El nombre de la opción 3", 50),
      option3Message: requireText(formData, "option3Message", "El mensaje de la opción 3", 500),
    });

    revalidatePath(`/dashboard/establishments/${establishmentId}/catalog`);
    revalidatePath(`/${context.citySlug}/businesses/${context.businessSlug}`);
  } catch (error) {
    console.error("Save business WhatsApp settings failed:", error);
    redirect(
      `/dashboard/establishments/${establishmentId}/catalog?error=${encodeURIComponent(
        "No pudimos guardar los mensajes de WhatsApp.",
      )}`,
    );
  }

  redirect(
    `/dashboard/establishments/${establishmentId}/catalog?message=${encodeURIComponent(
      "Mensajes de WhatsApp guardados.",
    )}`,
  );
}
