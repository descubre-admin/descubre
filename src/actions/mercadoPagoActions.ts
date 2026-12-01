"use server";

import { redirect } from "next/navigation";

import {
  createMercadoPagoSubscription,
  getMercadoPagoPreapproval,
} from "@/lib/mercadoPago";
import { getAssistedUsername } from "@/lib/assistedUsername";
import { getSiteUrl } from "@/lib/siteUrl";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCustomPlan } from "@/services/currentCustomPlanService";
import { getLatestSubscription } from "@/services/subscriptionService";

export async function startMercadoPagoSubscriptionCheckout(): Promise<never> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (getAssistedUsername(user.email)) redirect("/payment/transfer");

  const [{ data: profile }, subscription, customPlan] = await Promise.all([
    supabase
      .from("profiles")
      .select("account_status")
      .eq("id", user.id)
      .maybeSingle<{ account_status: string }>(),

    getLatestSubscription(user.id),

    getCurrentCustomPlan(user.id),
  ]);

  if (profile?.account_status !== "payment_pending") {
    redirect("/dashboard");
  }

  if (
    !subscription ||
    !["pending", "past_due"].includes(subscription.status) ||
    !customPlan
  ) {
    redirect(
      "/dashboard?error=No pudimos identificar la suscripción pendiente.",
    );
  }

  const payerEmail =
    process.env.MERCADOPAGO_ENV === "test"
      ? process.env.MERCADOPAGO_TEST_PAYER_EMAIL?.trim()
      : user.email?.trim();

  if (!payerEmail) {
    redirect(
      "/dashboard?error=No pudimos identificar un correo válido para Mercado Pago.",
    );
  }

  if (
    subscription.provider === "mercado_pago" &&
    subscription.providerSubscriptionId
  ) {
    try {
      const existing = await getMercadoPagoPreapproval(
        subscription.providerSubscriptionId,
      );

      if (
        existing.init_point &&
        (existing.status === "pending" ||
          existing.status === "authorized")
      ) {
        redirect(existing.init_point);
      }
    } catch (error) {
      console.error(
        "Could not reuse Mercado Pago subscription:",
        error,
      );
    }
  }

  const siteUrl = getSiteUrl();

  const created = await createMercadoPagoSubscription({
    payerEmail,
    amountArs: subscription.amountArs,
    billingPeriod: customPlan.billingPeriod,
    externalReference: subscription.id,
    backUrl: new URL(
      "/payment/mercado-pago/return",
      siteUrl,
    ).toString(),
  });

  if (!created.id || !created.init_point) {
    console.error(
      "Mercado Pago did not return checkout URL:",
      created,
    );

    redirect(
      "/dashboard?error=Mercado Pago no devolvió un enlace de pago válido.",
    );
  }

  const { error } = await supabase.rpc(
    "attach_mercado_pago_preapproval",
    {
      target_preapproval_id: created.id,
    },
  );

  if (error) {
    console.error(
      "Could not attach Mercado Pago preapproval:",
      error,
    );

    redirect(
      "/dashboard?error=No pudimos vincular el pago con tu cuenta.",
    );
  }

  redirect(created.init_point);
}
