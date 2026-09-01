"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  createBusinessCatalogItem,
  deleteBusinessCatalogItem,
  findBusinessCatalogItem,
  findManagedBusinessCatalogItems,
  removeBusinessCatalogImage,
  setBusinessCatalogCategoryOverride,
  setBusinessCatalogDisplayOrder,
  setBusinessCatalogImagePath,
  updateBusinessCatalogItem,
  uploadBusinessCatalogImage,
} from "@/repositories/businessCatalogRepository";
import { validateEstablishmentImage } from "@/utils/establishmentImages";
import {
  findOrCreateMasterProduct,
  findMasterProduct,
  setMasterProductImagePath,
  uploadMasterProductImage,
} from "@/repositories/masterProductRepository";

type EstablishmentContextRow = {
  id: string;
  slug: string;
  categories: { slug: string } | { slug: string }[] | null;
  cities: { slug: string } | { slug: string }[] | null;
};

function getString(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function getFirst<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function getPrice(formData: FormData): number | undefined {
  const raw = getString(formData, "price");
  if (!raw) return undefined;
  const normalized = raw.replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("El precio no es válido.");
  }
  return value;
}

function getDisplayOrder(formData: FormData): number {
  const raw = getString(formData, "displayOrder");
  if (!raw) return 0;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function getImageExtension(file: File): "jpg" | "png" | "webp" {
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

function catalogUrl(establishmentId: string, params?: { message?: string; error?: string }): string {
  const url = new URLSearchParams();
  if (params?.message) url.set("message", params.message);
  if (params?.error) url.set("error", params.error);
  const query = url.toString();
  return `/dashboard/establishments/${establishmentId}/catalog${query ? `?${query}` : ""}`;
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

  if (!membership) {
    throw new Error("No tenés permisos para administrar este comercio.");
  }

  const { data, error } = await supabase
    .from("establishments")
    .select(`id, slug, categories!inner(slug), cities!inner(slug)`)
    .eq("id", establishmentId)
    .single()
    .overrideTypes<EstablishmentContextRow, { merge: false }>();

  if (error || !data) {
    throw new Error("No pudimos encontrar el comercio.");
  }

  const category = getFirst(data.categories);
  const city = getFirst(data.cities);
  if (!category || category.slug !== "businesses" || !city) {
    throw new Error("Esta herramienta está disponible para comercios.");
  }

  return { user, businessSlug: data.slug, citySlug: city.slug };
}

function revalidateCatalog(establishmentId: string, citySlug?: string, businessSlug?: string) {
  revalidatePath(`/dashboard/establishments/${establishmentId}`);
  revalidatePath(`/dashboard/establishments/${establishmentId}/catalog`);
  revalidatePath("/businesses");
  revalidatePath("/");
  if (citySlug && businessSlug) {
    revalidatePath(`/${citySlug}/businesses/${businessSlug}`);
  }
}

function getPayload(formData: FormData) {
  const name = getString(formData, "name");
  if (name.length < 2 || name.length > 120) {
    throw new Error("El nombre debe tener entre 2 y 120 caracteres.");
  }
  const description = getString(formData, "description");
  if (description.length > 500) {
    throw new Error("La descripción no puede superar los 500 caracteres.");
  }

  return {
    name,
    description: description || undefined,
    categoryOverride: getString(formData, "categoryOverride") || null,
    price: getPrice(formData),
    currencyCode: "ARS",
    isActive: formData.get("isActive") === "on",
    displayOrder: getDisplayOrder(formData),
  };
}


export async function createBusinessCatalogItemFromMasterAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  const masterProductId = getString(formData, "masterProductId");
  if (!establishmentId || !masterProductId) redirect("/dashboard");

  try {
    const context = await loadContext(establishmentId);
    const masterProduct = await findMasterProduct(masterProductId);
    if (!masterProduct) throw new Error("No pudimos encontrar ese producto.");

    await createBusinessCatalogItem({
      establishmentId,
      masterProductId,
      name: masterProduct.name,
      description: masterProduct.description ?? undefined,
      categoryOverride: getString(formData, "categoryOverride") || null,
      price: getPrice(formData),
      currencyCode: "ARS",
      isActive: true,
      displayOrder: getDisplayOrder(formData),
    });

    revalidateCatalog(establishmentId, context.citySlug, context.businessSlug);
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : "";
    const message = rawMessage.includes("duplicate key") || rawMessage.includes("business_catalog_establishment_master_unique")
      ? "Ese producto ya está en tu catálogo."
      : rawMessage && !rawMessage.startsWith("Could not")
        ? rawMessage
        : "No pudimos agregar el producto a tu catálogo.";
    console.error("Create business catalog item from master failed:", error);
    redirect(catalogUrl(establishmentId, { error: message }));
  }

  redirect(catalogUrl(establishmentId, { message: "Producto agregado. Solo necesitás mantener actualizado tu precio." }));
}

export async function createBusinessCatalogItemAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  if (!establishmentId) redirect("/dashboard");

  try {
    const context = await loadContext(establishmentId);
    const payload = getPayload(formData);
    const shareToMaster = formData.get("shareToMaster") === "on";
    let masterProductId: string | undefined;
    let masterProductCreated = false;

    if (shareToMaster) {
      const masterResult = await findOrCreateMasterProduct(
        {
          name: payload.name,
          brand: getString(formData, "brand") || undefined,
          presentation: getString(formData, "presentation") || undefined,
          category: getString(formData, "category") || undefined,
          description: payload.description,
        },
        context.user.id,
      );
      masterProductId = masterResult.product.id;
      masterProductCreated = masterResult.created;
    }

    const item = await createBusinessCatalogItem({ establishmentId, masterProductId, ...payload });

    const image = formData.get("image");
    if (image instanceof File && image.size > 0) {
      const validation = validateEstablishmentImage(image);
      if (!validation.valid) {
        await deleteBusinessCatalogItem(item.id);
        throw new Error(validation.message);
      }

      const imagePath = `${establishmentId}/${item.id}/cover.${getImageExtension(image)}`;
      try {
        await uploadBusinessCatalogImage(imagePath, image);
        await setBusinessCatalogImagePath(item.id, imagePath);
        if (masterProductCreated && masterProductId) {
          const masterImagePath = `${context.user.id}/${masterProductId}/cover.${getImageExtension(image)}`;
          await uploadMasterProductImage(masterImagePath, image);
          await setMasterProductImagePath(masterProductId, masterImagePath);
        }
      } catch (error) {
        try { await deleteBusinessCatalogItem(item.id); } catch {}
        throw error;
      }
    }

    revalidateCatalog(establishmentId, context.citySlug, context.businessSlug);
  } catch (error) {
    const message = error instanceof Error && !error.message.startsWith("Could not")
      ? error.message
      : "No pudimos agregar el producto o servicio.";
    console.error("Create business catalog item failed:", error);
    redirect(catalogUrl(establishmentId, { error: message }));
  }

  redirect(catalogUrl(establishmentId, { message: "Producto o servicio agregado correctamente." }));
}

export async function updateBusinessCatalogItemAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  const itemId = getString(formData, "itemId");
  if (!establishmentId || !itemId) redirect("/dashboard");

  try {
    const context = await loadContext(establishmentId);
    const current = await findBusinessCatalogItem(itemId);
    if (!current || current.establishmentId !== establishmentId) {
      throw new Error("No pudimos encontrar el producto o servicio.");
    }

    await updateBusinessCatalogItem(itemId, getPayload(formData));

    const image = formData.get("image");
    if (image instanceof File && image.size > 0) {
      const validation = validateEstablishmentImage(image);
      if (!validation.valid) throw new Error(validation.message);

      const imagePath = `${establishmentId}/${itemId}/cover.${getImageExtension(image)}`;
      await uploadBusinessCatalogImage(imagePath, image);
      await setBusinessCatalogImagePath(itemId, imagePath);
      if (current.imagePath && current.imagePath !== imagePath) {
        try { await removeBusinessCatalogImage(current.imagePath); } catch (cleanupError) {
          console.error("Could not remove previous catalog image:", cleanupError);
        }
      }
    }

    revalidateCatalog(establishmentId, context.citySlug, context.businessSlug);
  } catch (error) {
    const message = error instanceof Error && !error.message.startsWith("Could not")
      ? error.message
      : "No pudimos actualizar el producto o servicio.";
    console.error("Update business catalog item failed:", error);
    redirect(catalogUrl(establishmentId, { error: message }));
  }

  redirect(catalogUrl(establishmentId, { message: "Producto o servicio actualizado." }));
}

export async function deleteBusinessCatalogItemAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  const itemId = getString(formData, "itemId");
  if (!establishmentId || !itemId) redirect("/dashboard");

  try {
    const context = await loadContext(establishmentId);
    const item = await findBusinessCatalogItem(itemId);
    if (!item || item.establishmentId !== establishmentId) {
      throw new Error("No pudimos encontrar el producto o servicio.");
    }
    if (item.imagePath) {
      try { await removeBusinessCatalogImage(item.imagePath); } catch (imageError) {
        console.error("Could not remove catalog image:", imageError);
      }
    }
    await deleteBusinessCatalogItem(itemId);
    revalidateCatalog(establishmentId, context.citySlug, context.businessSlug);
  } catch (error) {
    console.error("Delete business catalog item failed:", error);
    redirect(catalogUrl(establishmentId, { error: "No pudimos eliminar el producto o servicio." }));
  }

  redirect(catalogUrl(establishmentId, { message: "Producto o servicio eliminado." }));
}

export async function updateBusinessCatalogCategoryAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  const itemId = getString(formData, "itemId");
  const categoryOverride = getString(formData, "categoryOverride");
  if (!establishmentId || !itemId) redirect("/dashboard/catalog");

  try {
    const context = await loadContext(establishmentId);
    const item = await findBusinessCatalogItem(itemId);
    if (!item || item.establishmentId !== establishmentId) {
      throw new Error("No pudimos encontrar el producto.");
    }
    if (categoryOverride.length > 80) {
      throw new Error("La sección no puede superar los 80 caracteres.");
    }

    await setBusinessCatalogCategoryOverride(itemId, categoryOverride || null);
    revalidateCatalog(establishmentId, context.citySlug, context.businessSlug);
  } catch (error) {
    const message = error instanceof Error && !error.message.startsWith("Could not")
      ? error.message
      : "No pudimos cambiar la sección del producto.";
    console.error("Update business catalog category failed:", error);
    redirect(catalogUrl(establishmentId, { error: message }));
  }

  redirect(catalogUrl(establishmentId, { message: "Sección actualizada." }));
}

export async function moveBusinessCatalogItemAction(formData: FormData) {
  const establishmentId = getString(formData, "establishmentId");
  const itemId = getString(formData, "itemId");
  const direction = getString(formData, "direction");
  if (!establishmentId || !itemId || !["up", "down"].includes(direction)) {
    redirect("/dashboard/catalog");
  }

  try {
    const context = await loadContext(establishmentId);
    const items = await findManagedBusinessCatalogItems(establishmentId);
    const currentIndex = items.findIndex((item) => item.id === itemId);
    if (currentIndex < 0) throw new Error("No pudimos encontrar el producto.");

    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= items.length) {
      redirect(catalogUrl(establishmentId));
    }

    const current = items[currentIndex];
    const target = items[targetIndex];
    const currentOrder = current.displayOrder;
    const targetOrder = target.displayOrder;

    // If old records share the same order, normalize using their current list positions.
    const nextCurrentOrder = currentOrder === targetOrder ? targetIndex : targetOrder;
    const nextTargetOrder = currentOrder === targetOrder ? currentIndex : currentOrder;

    await setBusinessCatalogDisplayOrder(current.id, nextCurrentOrder);
    await setBusinessCatalogDisplayOrder(target.id, nextTargetOrder);
    revalidateCatalog(establishmentId, context.citySlug, context.businessSlug);
  } catch (error) {
    const message = error instanceof Error && !error.message.startsWith("Could not")
      ? error.message
      : "No pudimos cambiar el orden del catálogo.";
    console.error("Move business catalog item failed:", error);
    redirect(catalogUrl(establishmentId, { error: message }));
  }

  redirect(catalogUrl(establishmentId));
}

