"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/utils/generateSlug";
import { getFormString } from "@/utils/formData";

const allowedCategories = new Set([
  "accommodations",
  "businesses",
  "services",
]);

function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-AR")
    .trim()
    .replace(/\s+/g, " ");
}

export async function requestRubricAction(
  formData: FormData,
): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const categorySlug = getFormString(formData, "categorySlug");
  const requestedName = getFormString(formData, "requestedName").trim();

  if (
    !allowedCategories.has(categorySlug) ||
    requestedName.length < 2 ||
    requestedName.length > 60
  ) {
    redirect("/dashboard?rubricRequest=invalid");
  }

  const normalizedName = normalizeName(requestedName);

  const { data: category } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", categorySlug)
    .maybeSingle<{ id: string }>();

  if (!category) redirect("/dashboard?rubricRequest=invalid");

  const { data: existingRubrics } = await supabase
    .from("establishment_rubrics")
    .select("name")
    .eq("category_id", category.id);

  const alreadyExists = (existingRubrics ?? []).some(
    (rubric) => normalizeName(rubric.name) === normalizedName,
  );

  if (alreadyExists) {
    redirect("/dashboard?rubricRequest=exists");
  }

  const { error } = await supabase
    .from("establishment_rubric_requests")
    .insert({
      user_id: user.id,
      category_id: category.id,
      requested_name: requestedName,
      normalized_name: normalizedName,
    });

  if (error) {
    if (error.code === "23505") {
      redirect("/dashboard?rubricRequest=pending");
    }
    console.error("Could not request rubric:", error);
    redirect("/dashboard?rubricRequest=error");
  }

  revalidatePath("/dashboard/admin/rubrics");
  redirect("/dashboard?rubricRequest=sent");
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin" }>();

  if (profile?.role !== "admin") redirect("/dashboard");

  return { supabase, user };
}

export async function reviewRubricRequestAction(
  formData: FormData,
): Promise<void> {
  const { supabase, user } = await requireAdmin();
  const requestId = getFormString(formData, "requestId");
  const decision = getFormString(formData, "decision");

  if (!requestId || !["approve", "reject"].includes(decision)) {
    redirect("/dashboard/admin/rubrics?error=Solicitud inválida");
  }

  const { data: request, error: requestError } = await supabase
    .from("establishment_rubric_requests")
    .select("id, category_id, requested_name, status")
    .eq("id", requestId)
    .maybeSingle<{
      id: string;
      category_id: string;
      requested_name: string;
      status: string;
    }>();

  if (requestError || !request || request.status !== "pending") {
    redirect("/dashboard/admin/rubrics?error=La solicitud ya no está pendiente");
  }

  if (decision === "approve") {
    const slug = generateSlug(request.requested_name);

    const { error: rubricError } = await supabase
      .from("establishment_rubrics")
      .upsert(
        {
          category_id: request.category_id,
          name: request.requested_name,
          slug,
          is_active: true,
        },
        { onConflict: "category_id,slug" },
      );

    if (rubricError) {
      console.error("Could not approve rubric:", rubricError);
      redirect("/dashboard/admin/rubrics?error=No pudimos crear el rubro");
    }
  }

  const { error: reviewError } = await supabase
    .from("establishment_rubric_requests")
    .update({
      status: decision === "approve" ? "approved" : "rejected",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", requestId);

  if (reviewError) {
    console.error("Could not review rubric request:", reviewError);
    redirect("/dashboard/admin/rubrics?error=No pudimos revisar la solicitud");
  }

  revalidatePath("/dashboard/admin/rubrics");
  redirect(
    `/dashboard/admin/rubrics?message=${
      decision === "approve"
        ? "Rubro aprobado y agregado al catálogo."
        : "Solicitud rechazada."
    }`,
  );
}
