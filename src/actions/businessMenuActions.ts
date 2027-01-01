"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  createBusinessMenuItem,
  deleteBusinessMenuImage,
  deleteBusinessMenuItem,
  findBusinessMenuItem,
  setBusinessMenuItemAvailability,
  setBusinessMenuItemImage,
  updateBusinessMenuItem,
  uploadBusinessMenuImage,
} from "@/repositories/businessMenuRepository";
import { menuBelongsToBusiness } from "@/repositories/businessMenusRepository";
import {
  getEstablishmentImageExtension,
  validateEstablishmentImage,
} from "@/utils/establishmentImages";

function value(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function menuUrl(
  establishmentId: string,
  menuId: string,
  params?: { message?: string; error?: string },
): string {
  const search = new URLSearchParams();
  if (menuId !== establishmentId) search.set("carta", menuId);
  if (params?.message) search.set("message", params.message);
  if (params?.error) search.set("error", params.error);
  return `/dashboard/menu/${establishmentId}${search.size ? `?${search}` : ""}`;
}

function parsePrice(formData: FormData): number | null {
  const rawPrice = value(formData, "price").replace(",", ".");
  if (!rawPrice) return null;

  const price = Number(rawPrice);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Ingresá un precio válido.");
  }

  return price;
}

function validateTextFields(formData: FormData) {
  const name = value(formData, "name");
  const category = value(formData, "category") || "Otros";
  const description = value(formData, "description");

  if (name.length < 2 || name.length > 120) {
    throw new Error("Ingresá un nombre válido.");
  }
  if (category.length > 80) {
    throw new Error("La categoría no puede superar los 80 caracteres.");
  }
  if (description.length > 500) {
    throw new Error("La descripción no puede superar los 500 caracteres.");
  }

  return {
    name,
    category,
    description: description || null,
  };
}

async function authorize(establishmentId: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", establishmentId)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle();

  if (!data) {
    throw new Error("No tenés permisos para administrar este menú.");
  }
}

function getImage(formData: FormData): File | null {
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) return null;

  const validation = validateEstablishmentImage(image);
  if (!validation.valid) {
    throw new Error(validation.message);
  }

  return image;
}

function imagePath(
  establishmentId: string,
  itemId: string,
  image: File,
): string {
  return `${establishmentId}/${itemId}/${randomUUID()}.${getEstablishmentImageExtension(image)}`;
}

export async function createBusinessMenuItemAction(
  formData: FormData,
) {
  const establishmentId = value(formData, "establishmentId");
  const menuId = value(formData, "menuId") || establishmentId;
  if (!establishmentId) redirect("/dashboard/menu");

  let createdItemId: string | null = null;
  let uploadedImagePath: string | null = null;

  try {
    await authorize(establishmentId);

    const fields = validateTextFields(formData);
    const price = parsePrice(formData);
    const image = getImage(formData);
    if (!(await menuBelongsToBusiness(establishmentId, menuId))) {
      throw new Error("No encontramos esa carta.");
    }

    createdItemId = await createBusinessMenuItem({
      establishmentId,
      menuId,
      category: fields.category,
      name: fields.name,
      description: fields.description,
      price,
      isAvailable: true,
      displayOrder: Number(value(formData, "displayOrder") || 0),
    });

    if (image) {
      uploadedImagePath = imagePath(
        establishmentId,
        createdItemId,
        image,
      );
      await uploadBusinessMenuImage(uploadedImagePath, image);
      await setBusinessMenuItemImage(
        createdItemId,
        establishmentId,
        uploadedImagePath,
      );
    }

    revalidatePath(`/dashboard/menu/${establishmentId}`);
    revalidatePath(`/menu/${establishmentId}`);
  } catch (error) {
    if (uploadedImagePath) {
      await deleteBusinessMenuImage(uploadedImagePath).catch(
        () => undefined,
      );
    }
    if (createdItemId) {
      await deleteBusinessMenuItem(
        createdItemId,
        establishmentId,
      ).catch(() => undefined);
    }

    const message =
      error instanceof Error
        ? error.message
        : "No pudimos agregar el plato.";

    redirect(menuUrl(establishmentId, menuId, { error: message }));
  }

  redirect(
    menuUrl(establishmentId, menuId, {
      message: "Plato agregado.",
    }),
  );
}

export async function updateBusinessMenuItemAction(
  formData: FormData,
) {
  const establishmentId = value(formData, "establishmentId");
  const menuId = value(formData, "menuId") || establishmentId;
  const itemId = value(formData, "itemId");

  if (!establishmentId || !itemId) {
    redirect("/dashboard/menu");
  }

  let newlyUploadedPath: string | null = null;

  try {
    await authorize(establishmentId);

    const existing = await findBusinessMenuItem(
      itemId,
      establishmentId,
    );
    if (!existing) {
      throw new Error("No encontramos ese plato.");
    }

    const category = value(formData, "category");
    const description = value(formData, "description");
    if (!category || category.length > 80 || description.length > 500) {
      throw new Error("Revisá la categoría y la descripción.");
    }
    const image = getImage(formData);

    if (image) {
      newlyUploadedPath = imagePath(
        establishmentId,
        itemId,
        image,
      );

      await uploadBusinessMenuImage(
        newlyUploadedPath,
        image,
      );
    }

    await updateBusinessMenuItem(
      itemId,
      establishmentId,
      {
        category,
        description: description || null,
        ...(newlyUploadedPath
          ? { imagePath: newlyUploadedPath }
          : {}),
      },
    );

    if (
      newlyUploadedPath &&
      existing.imagePath
    ) {
      await deleteBusinessMenuImage(
        existing.imagePath,
      ).catch(() => undefined);
    }

    revalidatePath(`/dashboard/menu/${establishmentId}`);
    revalidatePath(`/menu/${establishmentId}`);
  } catch (error) {
    if (newlyUploadedPath) {
      await deleteBusinessMenuImage(
        newlyUploadedPath,
      ).catch(() => undefined);
    }

    const message =
      error instanceof Error
        ? error.message
        : "No pudimos actualizar el plato.";

    redirect(menuUrl(establishmentId, menuId, { error: message }));
  }

  redirect(
    menuUrl(establishmentId, menuId, {
      message: "Plato actualizado.",
    }),
  );
}

export async function toggleBusinessMenuAvailabilityAction(
  formData: FormData,
) {
  const establishmentId = value(formData, "establishmentId");
  const menuId = value(formData, "menuId") || establishmentId;
  const itemId = value(formData, "itemId");
  const available = value(formData, "available") === "true";

  if (!establishmentId || !itemId) {
    redirect("/dashboard/menu");
  }

  try {
    await authorize(establishmentId);
    await setBusinessMenuItemAvailability(
      itemId,
      establishmentId,
      available,
    );
    revalidatePath(`/dashboard/menu/${establishmentId}`);
    revalidatePath(`/menu/${establishmentId}`);
  } catch {
    redirect(
      menuUrl(establishmentId, menuId, {
        error: "No pudimos cambiar la disponibilidad.",
      }),
    );
  }

  redirect(menuUrl(establishmentId, menuId));
}

export async function deleteBusinessMenuItemAction(
  formData: FormData,
) {
  const establishmentId = value(formData, "establishmentId");
  const menuId = value(formData, "menuId") || establishmentId;
  const itemId = value(formData, "itemId");

  if (!establishmentId || !itemId) {
    redirect("/dashboard/menu");
  }

  try {
    await authorize(establishmentId);

    const existing = await findBusinessMenuItem(
      itemId,
      establishmentId,
    );
    if (!existing) {
      throw new Error("No encontramos ese plato.");
    }

    await deleteBusinessMenuItem(itemId, establishmentId);
    await deleteBusinessMenuImage(
      existing.imagePath,
    ).catch(() => undefined);

    revalidatePath(`/dashboard/menu/${establishmentId}`);
    revalidatePath(`/menu/${establishmentId}`);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No pudimos eliminar el plato.";

    redirect(menuUrl(establishmentId, menuId, { error: message }));
  }

  redirect(
    menuUrl(establishmentId, menuId, {
      message: "Plato eliminado.",
    }),
  );
}
