"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getFormString } from "@/utils/formData";

async function assertUnitAccess(establishmentId: string, unitId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", establishmentId)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle<{ role: string }>();
  if (!membership) throw new Error("No tenés acceso a este complejo.");

  const { data: unit } = await supabase
    .from("accommodation_units")
    .select("id")
    .eq("id", unitId)
    .eq("establishment_id", establishmentId)
    .maybeSingle<{ id: string }>();
  if (!unit) throw new Error("No pudimos identificar la unidad.");

  return supabase;
}

function revalidate(establishmentId: string, unitId: string) {
  revalidatePath(`/dashboard/establishments/${establishmentId}/units`);
  revalidatePath(`/dashboard/establishments/${establishmentId}/units/${unitId}/calendar`);
  revalidatePath("/[citySlug]/establishments/[slug]", "page");
  updateTag("public-content");
}

export async function createAccommodationUnitBlockedPeriod(formData: FormData): Promise<void> {
  const establishmentId = getFormString(formData, "establishmentId");
  const unitId = getFormString(formData, "unitId");
  const startDate = getFormString(formData, "startDate");
  const endDate = getFormString(formData, "endDate");
  const note = getFormString(formData, "note");
  if (!establishmentId || !unitId || !startDate || !endDate || endDate < startDate) return;

  const supabase = await assertUnitAccess(establishmentId, unitId);
  const { error } = await supabase.from("accommodation_unit_blocked_periods").insert({
    unit_id: unitId,
    start_date: startDate,
    end_date: endDate,
    note: note.trim() || null,
  });
  if (error) throw new Error(`No pudimos bloquear las fechas: ${error.message}`);
  revalidate(establishmentId, unitId);
}

export async function deleteAccommodationUnitBlockedPeriod(formData: FormData): Promise<void> {
  const establishmentId = getFormString(formData, "establishmentId");
  const unitId = getFormString(formData, "unitId");
  const periodId = getFormString(formData, "periodId");
  if (!establishmentId || !unitId || !periodId) return;

  const supabase = await assertUnitAccess(establishmentId, unitId);
  const { error } = await supabase
    .from("accommodation_unit_blocked_periods")
    .delete()
    .eq("id", periodId)
    .eq("unit_id", unitId);
  if (error) throw new Error(`No pudimos eliminar el bloqueo: ${error.message}`);
  revalidate(establishmentId, unitId);
}
