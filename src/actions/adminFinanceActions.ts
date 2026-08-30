"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getFormString } from "@/utils/formData";

export async function reviewBankTransferAction(formData: FormData): Promise<never> {
  const requestId = getFormString(formData, "requestId");
  const status = getFormString(formData, "status");
  const notes = getFormString(formData, "notes") || null;

  if (!requestId || (status !== "approved" && status !== "rejected")) {
    redirect("/dashboard/admin/transfers?error=Solicitud inválida");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin"; account_status: string }>();

  if (profile?.role !== "admin" || profile.account_status !== "active") {
    redirect("/dashboard");
  }

  const { error } = await supabase.rpc("review_bank_transfer_payment", {
    target_request_id: requestId,
    target_status: status,
    target_notes: notes,
  });

  if (error) {
    console.error("Could not review bank transfer:", error);
    redirect("/dashboard/admin/transfers?error=No pudimos revisar la transferencia");
  }

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/transfers");
  revalidatePath("/dashboard/admin/accounts");
  revalidatePath("/dashboard");

  redirect(
    `/dashboard/admin/transfers?message=${encodeURIComponent(
      status === "approved"
        ? "Transferencia confirmada y cuenta activada."
        : "Transferencia rechazada. La cuenta continúa esperando pago.",
    )}`,
  );
}
