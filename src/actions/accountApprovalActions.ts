"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { reviewAccountApproval, updateAccountPlan } from "@/services/accountApprovalService";
import { getFormString } from "@/utils/formData";

export async function reviewAccountApprovalAction(formData: FormData): Promise<void> {
  const userId = getFormString(formData, "userId");
  const status = getFormString(formData, "status");
  const notes = getFormString(formData, "notes") || null;

  if (!userId || (status !== "active" && status !== "suspended")) {
    redirect("/dashboard/admin/accounts?error=Solicitud inválida");
  }

  try {
    await reviewAccountApproval({ userId, status, notes });
  } catch (error) {
    console.error("Could not review account:", error);
    redirect("/dashboard/admin/accounts?error=No pudimos actualizar la cuenta");
  }

  revalidatePath("/dashboard/admin/accounts");
  revalidatePath("/dashboard");
  redirect(
    `/dashboard/admin/accounts?message=${encodeURIComponent(
      status === "active" ? "Cuenta aprobada correctamente." : "Cuenta suspendida correctamente.",
    )}`,
  );
}


export async function updateAdminAccountPlanAction(formData: FormData): Promise<void> {
  const userId = getFormString(formData, "userId");
  const planId = getFormString(formData, "planId");
  const billingPeriod = getFormString(formData, "billingPeriod");

  if (!userId || !planId || (billingPeriod !== "monthly" && billingPeriod !== "annual")) {
    redirect("/dashboard/admin/accounts?error=Datos de plan inválidos");
  }

  try {
    await updateAccountPlan({ userId, planId, billingPeriod });
  } catch (error) {
    console.error("Could not update account plan:", error);
    redirect("/dashboard/admin/accounts?error=No pudimos actualizar el plan");
  }

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/accounts");
  revalidatePath("/dashboard");
  redirect("/dashboard/admin/accounts?message=Plan actualizado correctamente.");
}
