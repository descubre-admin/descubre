"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { deleteAccountCompletely } from "@/services/adminAccountDeletionService";

export async function deleteAccountPermanentlyAction(formData: FormData): Promise<never> {
  const targetUserId = String(formData.get("userId") ?? "").trim();
  const confirmation = String(formData.get("confirmation") ?? "").trim();

  if (!targetUserId || confirmation !== "ELIMINAR") {
    redirect("/dashboard/admin/accounts?error=La confirmación de eliminación no es válida.");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin"; account_status: string }>();

  if (adminProfile?.role !== "admin" || adminProfile.account_status !== "active") {
    redirect("/dashboard");
  }

  try {
    await deleteAccountCompletely({
      targetUserId,
      actingAdminId: user.id,
    });
  } catch (error) {
    console.error("Could not permanently delete account:", error);
    const message = error instanceof Error && error.message.includes("MERCADO_PAGO")
      ? "No pudimos cancelar la suscripción de Mercado Pago. La cuenta no fue eliminada."
      : "No pudimos eliminar completamente la cuenta. No se completó el borrado.";
    redirect(`/dashboard/admin/accounts?error=${encodeURIComponent(message)}`);
  }

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/accounts");
  revalidatePath("/dashboard/admin/subscriptions");
  revalidatePath("/dashboard/admin/transfers");
  redirect("/dashboard/admin/accounts?message=Cuenta y todos sus datos relacionados eliminados definitivamente.");
}
