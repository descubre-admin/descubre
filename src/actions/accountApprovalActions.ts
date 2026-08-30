"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { reviewAccountApproval, updateAccountPlan } from "@/services/accountApprovalService";
import { setUserCategoryPermissions } from "@/services/categoryPermissionService";
import type { EstablishmentCategory } from "@/lib/pricing";
import { getFormString } from "@/utils/formData";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateMercadoPagoSubscription } from "@/lib/mercadoPago";

export async function reviewAccountApprovalAction(formData: FormData): Promise<void> {
  const userId = getFormString(formData, "userId");
  const status = getFormString(formData, "status");
  const notes = getFormString(formData, "notes") || null;

  if (!userId || (status !== "active" && status !== "suspended")) {
    redirect("/dashboard/admin/accounts?error=Solicitud inválida");
  }

  try {
    const admin = createAdminClient();
    const { data: targetSubscription } = await admin
      .from("subscriptions")
      .select("id, provider, provider_subscription_id, status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle<{
        id: string;
        provider: "manual" | "mercado_pago" | "bank_transfer";
        provider_subscription_id: string | null;
        status: string;
      }>();

    if (targetSubscription?.provider === "mercado_pago" && targetSubscription.provider_subscription_id) {
      if (status === "suspended" && targetSubscription.status === "active") {
        await updateMercadoPagoSubscription(targetSubscription.provider_subscription_id, { status: "paused" });
      }

      if (status === "active" && targetSubscription.status === "paused") {
        await updateMercadoPagoSubscription(targetSubscription.provider_subscription_id, { status: "authorized" });
        await admin
          .from("subscriptions")
          .update({ status: "active", updated_at: new Date().toISOString() })
          .eq("id", targetSubscription.id);
      }
    }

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


export async function updateAdminCategoryPermissionsAction(formData: FormData): Promise<void> {
  const userId = getFormString(formData, "userId");
  const allowed = new Set<EstablishmentCategory>(["accommodations", "businesses", "services"]);
  const permissions = Array.from(allowed).flatMap((category) => {
    const rawValue = getFormString(formData, `limit_${category}`);
    const maxEstablishments = Number.parseInt(rawValue, 10);

    if (!Number.isInteger(maxEstablishments) || maxEstablishments <= 0) {
      return [];
    }

    return [{ category, maxEstablishments: Math.min(maxEstablishments, 100) }];
  });

  if (!userId) {
    redirect("/dashboard/admin/accounts?error=Datos de permisos inválidos");
  }

  try {
    await setUserCategoryPermissions({ userId, permissions });
  } catch (error) {
    console.error("Could not update category permissions:", error);
    redirect("/dashboard/admin/accounts?error=No pudimos actualizar los permisos");
  }

  revalidatePath("/dashboard/admin/accounts");
  revalidatePath("/dashboard");
  redirect("/dashboard/admin/accounts?message=Límites de publicaciones actualizados.");
}
