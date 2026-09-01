"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addBusinessFlyerItems, createBusinessFlyer, findBusinessFlyerDetail, replaceBusinessFlyerItems, setBusinessFlyerStatus, updateBusinessFlyer } from "@/repositories/businessFlyerRepository";
import { findManagedBusinessCatalogItems } from "@/repositories/businessCatalogRepository";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function createBusinessFlyerAction(formData: FormData) {
  const establishmentId = value(formData, "establishmentId");
  const title = value(formData, "title");
  if (!establishmentId) redirect("/dashboard/offers");
  if (title.length < 2 || title.length > 120) {
    redirect(`/dashboard/offers/${establishmentId}?error=${encodeURIComponent("Ingresá un título válido.")}`);
  }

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
  if (!membership) redirect("/dashboard/offers");

  try {
    const startsAt = value(formData, "startsAt") || null;
    const endsAt = value(formData, "endsAt") || null;
    if (startsAt && endsAt && endsAt < startsAt) throw new Error("La fecha de finalización no puede ser anterior al inicio.");

    const catalog = await findManagedBusinessCatalogItems(establishmentId);
    const selected = new Set(formData.getAll("catalogItemId").map(String));
    const selectedItems = catalog.filter((item) => selected.has(item.id));
    if (selectedItems.length === 0) throw new Error("Seleccioná al menos un producto.");

    const flyerId = await createBusinessFlyer({ establishmentId, title, startsAt, endsAt, createdBy: user.id });
    await addBusinessFlyerItems(
      flyerId,
      selectedItems.map((item, index) => {
        const rawOffer = value(formData, `offerPrice_${item.id}`).replace(",", ".");
        const parsedOffer = rawOffer ? Number(rawOffer) : null;
        return {
          catalogItemId: item.id,
          regularPrice: item.price,
          offerPrice: parsedOffer !== null && Number.isFinite(parsedOffer) && parsedOffer >= 0 ? parsedOffer : null,
          displayOrder: index,
        };
      }),
    );
    revalidatePath(`/dashboard/offers/${establishmentId}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos crear el folleto.";
    redirect(`/dashboard/offers/${establishmentId}?error=${encodeURIComponent(message)}`);
  }

  redirect(`/dashboard/offers/${establishmentId}?message=${encodeURIComponent("Folleto creado como borrador.")}`);
}

export async function setBusinessFlyerStatusAction(formData: FormData) {
  const establishmentId = value(formData, "establishmentId");
  const flyerId = value(formData, "flyerId");
  const status = value(formData, "status");
  if (!establishmentId || !flyerId || !["draft", "published", "archived"].includes(status)) {
    redirect("/dashboard/offers");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("establishment_members").select("role")
    .eq("establishment_id", establishmentId).eq("user_id", user.id).in("role", ["owner","manager"]).maybeSingle();
  if (!membership) redirect("/dashboard/offers");

  try {
    await setBusinessFlyerStatus(flyerId, establishmentId, status as "draft" | "published" | "archived");
    revalidatePath(`/dashboard/offers/${establishmentId}`);
    revalidatePath(`/dashboard/offers/${establishmentId}/${flyerId}`);
  } catch {
    redirect(`/dashboard/offers/${establishmentId}/${flyerId}?error=${encodeURIComponent("No pudimos cambiar el estado del folleto.")}`);
  }
  redirect(`/dashboard/offers/${establishmentId}/${flyerId}`);
}

export async function duplicateBusinessFlyerAction(formData: FormData) {
  const establishmentId = value(formData, "establishmentId");
  const flyerId = value(formData, "flyerId");
  if (!establishmentId || !flyerId) redirect("/dashboard/offers");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  try {
    const source = await findBusinessFlyerDetail(flyerId, establishmentId);
    if (!source) throw new Error("No pudimos encontrar el folleto.");
    const newId = await createBusinessFlyer({
      establishmentId,
      title: `Copia de ${source.title}`.slice(0, 120),
      startsAt: null,
      endsAt: null,
      createdBy: user.id,
    });
    await addBusinessFlyerItems(newId, source.items.map((item, index) => ({
      catalogItemId: item.catalogItemId,
      regularPrice: item.regularPrice,
      offerPrice: item.offerPrice,
      displayOrder: index,
    })));
    revalidatePath(`/dashboard/offers/${establishmentId}`);
    redirect(`/dashboard/offers/${establishmentId}/${newId}?message=${encodeURIComponent("Folleto duplicado. Ajustá fechas, productos y precios antes de publicarlo.")}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos duplicar el folleto.";
    redirect(`/dashboard/offers/${establishmentId}/${flyerId}?error=${encodeURIComponent(message)}`);
  }
}

export async function updateBusinessFlyerAction(formData: FormData) {
  const establishmentId = value(formData, "establishmentId");
  const flyerId = value(formData, "flyerId");
  const title = value(formData, "title");
  if (!establishmentId || !flyerId) redirect("/dashboard/offers");

  try {
    const startsAt = value(formData, "startsAt") || null;
    const endsAt = value(formData, "endsAt") || null;
    const rawTemplate = value(formData, "templateKey");
    const templateKey = ["classic", "offers", "minimal"].includes(rawTemplate) ? rawTemplate as "classic" | "offers" | "minimal" : "classic";
    if (title.length < 2 || title.length > 120) throw new Error("Ingresá un título válido.");
    if (startsAt && endsAt && endsAt < startsAt) throw new Error("La fecha de finalización no puede ser anterior al inicio.");

    const catalog = await findManagedBusinessCatalogItems(establishmentId);
    const selected = new Set(formData.getAll("catalogItemId").map(String));
    const selectedItems = catalog.filter((item) => selected.has(item.id));
    if (selectedItems.length === 0) throw new Error("Seleccioná al menos un producto.");

    await updateBusinessFlyer(flyerId, establishmentId, { title, startsAt, endsAt, templateKey });
    await replaceBusinessFlyerItems(flyerId, selectedItems.map((item, index) => {
      const rawOffer = value(formData, `offerPrice_${item.id}`).replace(",", ".");
      const parsedOffer = rawOffer ? Number(rawOffer) : null;
      return {
        catalogItemId: item.id,
        regularPrice: item.price,
        offerPrice: parsedOffer !== null && Number.isFinite(parsedOffer) && parsedOffer >= 0 ? parsedOffer : null,
        displayOrder: index,
      };
    }));
    await setBusinessFlyerStatus(flyerId, establishmentId, "draft");
    revalidatePath(`/dashboard/offers/${establishmentId}/${flyerId}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pudimos actualizar el folleto.";
    redirect(`/dashboard/offers/${establishmentId}/${flyerId}?error=${encodeURIComponent(message)}`);
  }

  redirect(`/dashboard/offers/${establishmentId}/${flyerId}?message=${encodeURIComponent("Cambios guardados. El folleto volvió a borrador para que lo revises.")}`);
}
