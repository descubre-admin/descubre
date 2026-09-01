"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deactivateCatalogOffer, upsertCatalogOffer } from "@/repositories/businessCatalogOfferRepository";
import { findBusinessCatalogItem } from "@/repositories/businessCatalogRepository";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}
function url(establishmentId: string, message?: string, error?: string) {
  const p = new URLSearchParams();
  if (message) p.set("message", message);
  if (error) p.set("error", error);
  return `/dashboard/establishments/${establishmentId}/catalog${p.size ? `?${p}` : ""}`;
}
async function authorize(establishmentId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("establishment_members").select("role")
    .eq("establishment_id", establishmentId).eq("user_id", user.id)
    .in("role", ["owner","manager"]).maybeSingle();
  if (!data) throw new Error("No tenés permisos para administrar este comercio.");
}

export async function saveCatalogOfferAction(formData: FormData) {
  const establishmentId = text(formData, "establishmentId");
  const catalogItemId = text(formData, "catalogItemId");
  if (!establishmentId || !catalogItemId) redirect("/dashboard/catalog");

  try {
    await authorize(establishmentId);
    const item = await findBusinessCatalogItem(catalogItemId);
    if (!item || item.establishmentId !== establishmentId) throw new Error("No encontramos ese producto.");
    const offerPrice = Number(text(formData, "offerPrice").replace(",", "."));
    if (!Number.isFinite(offerPrice) || offerPrice < 0) throw new Error("Ingresá un precio de oferta válido.");
    const startsAtRaw = text(formData, "startsAt");
    const endsAtRaw = text(formData, "endsAt");
    if (!endsAtRaw) throw new Error("Elegí hasta cuándo estará vigente la oferta.");
    const startsAt = startsAtRaw ? new Date(startsAtRaw).toISOString() : new Date().toISOString();
    const endsAtDate = new Date(endsAtRaw);
    endsAtDate.setHours(23,59,59,999);
    const endsAt = endsAtDate.toISOString();
    if (endsAt <= startsAt) throw new Error("La fecha final debe ser posterior al inicio.");
    await upsertCatalogOffer({ catalogItemId, establishmentId, offerPrice, startsAt, endsAt });
    revalidatePath(`/dashboard/establishments/${establishmentId}/catalog`);
    revalidatePath("/offers-today");
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos guardar la oferta.";
    redirect(url(establishmentId, undefined, message));
  }
  redirect(url(establishmentId, "Oferta guardada."));
}

export async function deactivateCatalogOfferAction(formData: FormData) {
  const establishmentId = text(formData, "establishmentId");
  const catalogItemId = text(formData, "catalogItemId");
  if (!establishmentId || !catalogItemId) redirect("/dashboard/catalog");
  try {
    await authorize(establishmentId);
    await deactivateCatalogOffer(catalogItemId, establishmentId);
    revalidatePath(`/dashboard/establishments/${establishmentId}/catalog`);
    revalidatePath("/offers-today");
  } catch {}
  redirect(url(establishmentId, "Oferta desactivada."));
}
