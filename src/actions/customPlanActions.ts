"use server";

import { redirect } from "next/navigation";

import {
  isCustomBillingPeriod,
  parseCustomPlan,
  serializeCustomPlan,
} from "@/lib/customPlan";
import { createClient } from "@/lib/supabase/server";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function scheduleCustomPlanChange(formData: FormData): Promise<never> {
  const configValue = value(formData, "config");
  const billingValue = value(formData, "billing");
  const modules = parseCustomPlan(configValue);
  const billing = isCustomBillingPeriod(billingValue) ? billingValue : undefined;

  if (!modules || !billing) redirect("/dashboard?section=plan&error=El nuevo plan no es válido.");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase.rpc("schedule_custom_plan_change", {
    target_plan_config: serializeCustomPlan(modules),
    target_billing_period: billing,
  });

  if (error) {
    console.error("Could not schedule custom plan change:", error);
    redirect(`/dashboard?section=plan&error=${encodeURIComponent("No pudimos programar el cambio de plan.")}`);
  }

  const effectiveAt = typeof data === "string" ? data : null;
  const message = effectiveAt
    ? `Cambio programado para el ${new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(effectiveAt))}.`
    : "Cambio de plan programado correctamente.";

  redirect(`/dashboard?section=plan&message=${encodeURIComponent(message)}`);
}
