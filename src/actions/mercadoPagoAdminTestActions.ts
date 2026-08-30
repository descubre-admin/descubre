"use server";

import { redirect } from "next/navigation";

import { createMercadoPagoAdminVerificationSubscription } from "@/lib/mercadoPago";
import { getSiteUrl } from "@/lib/siteUrl";
import { createClient } from "@/lib/supabase/server";

export async function startAdminMercadoPagoVerification(): Promise<never> {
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

  if (!user.email) {
    redirect("/dashboard/admin/accounts?error=Tu administrador no tiene un correo válido.");
  }

  const siteUrl = getSiteUrl();
  const created = await createMercadoPagoAdminVerificationSubscription({
    payerEmail: user.email.trim(),
    externalReference: `admin-mp-check:${user.id}:${Date.now()}`,
    backUrl: new URL("/payment/mercado-pago/admin-test-return", siteUrl).toString(),
  });

  if (!created.init_point) {
    console.error("Mercado Pago did not return admin verification checkout:", created);
    redirect("/dashboard/admin/accounts?error=Mercado Pago no devolvió un checkout válido.");
  }

  redirect(created.init_point);
}
