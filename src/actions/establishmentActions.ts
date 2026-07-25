"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/utils/generateSlug";

export async function createEstablishmentDraft(
  formData: FormData,
) {
  const name = String(
    formData.get("name") ?? "",
  ).trim();

  const cityId = String(
    formData.get("cityId") ?? "",
  ).trim();

  const categoryId = String(
    formData.get("categoryId") ?? "",
  ).trim();

  const shortDescription = String(
    formData.get("shortDescription") ?? "",
  ).trim();

  const description = String(
    formData.get("description") ?? "",
  ).trim();

  const address = String(
    formData.get("address") ?? "",
  ).trim();

  const whatsapp = String(
    formData.get("whatsapp") ?? "",
  ).trim();

  if (!name || !cityId || !categoryId) {
    redirect(
      "/dashboard/establishments/new?error=Completá el nombre, la ciudad y la categoría.",
    );
  }

  if (name.length < 3) {
    redirect(
      "/dashboard/establishments/new?error=El nombre debe tener al menos 3 caracteres.",
    );
  }

  if (
    shortDescription.length > 160
  ) {
    redirect(
      "/dashboard/establishments/new?error=La descripción corta no puede superar los 160 caracteres.",
    );
  }

  const baseSlug = generateSlug(name);

  if (!baseSlug) {
    redirect(
      "/dashboard/establishments/new?error=No pudimos generar un identificador válido.",
    );
  }

  /*
   * A short random suffix avoids collisions when two
   * establishments in the same city use the same name.
   */
  const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

  const supabase = await createClient();

  const {
    data: establishmentId,
    error,
  } = await supabase.rpc(
    "create_establishment_draft",
    {
      establishment_name: name,
      establishment_slug: slug,
      establishment_city_id: cityId,
      establishment_category_id: categoryId,
      establishment_short_description:
        shortDescription,
      establishment_description: description,
      establishment_address: address,
      establishment_whatsapp: whatsapp,
    },
  );

  if (error || !establishmentId) {
    console.error(
      "Could not create establishment:",
      error,
    );

    redirect(
      "/dashboard/establishments/new?error=No pudimos crear el establecimiento.",
    );
  }

  redirect(
    `/dashboard/establishments/${establishmentId}?message=El establecimiento fue creado como borrador.`,
  );
}