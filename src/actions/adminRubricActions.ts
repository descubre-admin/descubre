"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/utils/generateSlug";
import { getFormString } from "@/utils/formData";

const allowedCategorySlugs = new Set([
  "accommodations",
  "businesses",
  "services",
]);

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin" }>();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return supabase;
}

function adminRubricsUrl(params: {
  message?: string;
  error?: string;
}): string {
  const searchParams = new URLSearchParams();

  if (params.message) {
    searchParams.set("message", params.message);
  }

  if (params.error) {
    searchParams.set("error", params.error);
  }

  const query = searchParams.toString();
  return query
    ? `/dashboard/admin/rubrics?${query}`
    : "/dashboard/admin/rubrics";
}

export async function createRubricAction(
  formData: FormData,
): Promise<void> {
  const supabase = await requireAdmin();
  const categorySlug = getFormString(formData, "categorySlug");
  const name = getFormString(formData, "name").trim();
  const displayOrderRaw = getFormString(formData, "displayOrder");
  const displayOrder = Number.parseInt(displayOrderRaw, 10);

  if (
    !allowedCategorySlugs.has(categorySlug) ||
    name.length < 2 ||
    name.length > 60
  ) {
    redirect(
      adminRubricsUrl({
        error: "Revisá el tipo y el nombre del rubro.",
      }),
    );
  }

  const slug = generateSlug(name);

  if (!slug) {
    redirect(
      adminRubricsUrl({
        error: "No pudimos generar un identificador para ese rubro.",
      }),
    );
  }

  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", categorySlug)
    .maybeSingle<{ id: string }>();

  if (categoryError || !category) {
    redirect(
      adminRubricsUrl({
        error: "No encontramos la categoría principal seleccionada.",
      }),
    );
  }

  const { error } = await supabase
    .from("establishment_rubrics")
    .insert({
      category_id: category.id,
      name,
      slug,
      display_order: Number.isInteger(displayOrder) ? displayOrder : 0,
      is_active: true,
    });

  if (error) {
    console.error("Could not create rubric:", error);
    redirect(
      adminRubricsUrl({
        error:
          error.code === "23505"
            ? "Ese rubro ya existe dentro de la categoría."
            : "No pudimos crear el rubro.",
      }),
    );
  }

  revalidatePath("/dashboard/admin/rubrics");
  revalidatePath("/dashboard");
  redirect(
    adminRubricsUrl({
      message: "Rubro creado correctamente.",
    }),
  );
}

export async function updateRubricAction(
  formData: FormData,
): Promise<void> {
  const supabase = await requireAdmin();
  const rubricId = getFormString(formData, "rubricId");
  const name = getFormString(formData, "name").trim();
  const displayOrderRaw = getFormString(formData, "displayOrder");
  const displayOrder = Number.parseInt(displayOrderRaw, 10);

  if (!rubricId || name.length < 2 || name.length > 60) {
    redirect(
      adminRubricsUrl({
        error: "Datos de rubro inválidos.",
      }),
    );
  }

  const slug = generateSlug(name);

  const { error } = await supabase
    .from("establishment_rubrics")
    .update({
      name,
      slug,
      display_order: Number.isInteger(displayOrder) ? displayOrder : 0,
    })
    .eq("id", rubricId);

  if (error) {
    console.error("Could not update rubric:", error);
    redirect(
      adminRubricsUrl({
        error:
          error.code === "23505"
            ? "Ya existe otro rubro con ese nombre."
            : "No pudimos actualizar el rubro.",
      }),
    );
  }

  revalidatePath("/dashboard/admin/rubrics");
  revalidatePath("/dashboard");
  redirect(
    adminRubricsUrl({
      message: "Rubro actualizado correctamente.",
    }),
  );
}

export async function toggleRubricAction(
  formData: FormData,
): Promise<void> {
  const supabase = await requireAdmin();
  const rubricId = getFormString(formData, "rubricId");
  const nextActive = getFormString(formData, "nextActive") === "true";

  if (!rubricId) {
    redirect(
      adminRubricsUrl({
        error: "Rubro inválido.",
      }),
    );
  }

  const { error } = await supabase
    .from("establishment_rubrics")
    .update({ is_active: nextActive })
    .eq("id", rubricId);

  if (error) {
    console.error("Could not toggle rubric:", error);
    redirect(
      adminRubricsUrl({
        error: "No pudimos cambiar el estado del rubro.",
      }),
    );
  }

  revalidatePath("/dashboard/admin/rubrics");
  revalidatePath("/dashboard");
  redirect(
    adminRubricsUrl({
      message: nextActive
        ? "Rubro activado."
        : "Rubro desactivado.",
    }),
  );
}
