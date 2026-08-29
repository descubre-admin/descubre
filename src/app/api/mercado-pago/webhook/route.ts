import { NextResponse } from "next/server";

import {
  getMercadoPagoAuthorizedPayment,
  getMercadoPagoPayment,
  getMercadoPagoPreapproval,
  verifyMercadoPagoWebhookSignature,
} from "@/lib/mercadoPago";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type WebhookBody = {
  id?: number | string;
  type?: string;
  action?: string;
  data?: { id?: number | string };
};

function addBillingPeriod(startIso: string, billing: "monthly" | "annual") {
  const date = new Date(startIso);
  if (billing === "annual") date.setUTCFullYear(date.getUTCFullYear() + 1);
  else date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString();
}

async function activateSubscription(input: {
  subscriptionId?: string | null;
  preapprovalId?: string | null;
  paymentId?: string | null;
  approvedAt?: string | null;
  payerId?: string | null;
}) {
  const admin = createAdminClient();

  let query = admin
    .from("subscriptions")
    .select("id, user_id, billing_period, started_at, status")
    .limit(1);

  if (input.subscriptionId) query = query.eq("id", input.subscriptionId);
  else if (input.preapprovalId) query = query.eq("provider_subscription_id", input.preapprovalId);
  else return;

  const { data: subscription, error } = await query.maybeSingle<{
    id: string;
    user_id: string;
    billing_period: "monthly" | "annual";
    started_at: string | null;
    status: string;
  }>();

  if (error || !subscription) {
    console.error("Mercado Pago webhook could not resolve subscription:", error);
    return;
  }

  let preapproval = null;
  if (input.preapprovalId) {
    try {
      preapproval = await getMercadoPagoPreapproval(input.preapprovalId);
    } catch (error) {
      console.error("Could not fetch preapproval during activation:", error);
    }
  }

  const periodStart = input.approvedAt ?? new Date().toISOString();
  const nextPaymentDate = preapproval?.next_payment_date;
  const periodEnd = nextPaymentDate && new Date(nextPaymentDate) > new Date(periodStart)
    ? new Date(nextPaymentDate).toISOString()
    : addBillingPeriod(periodStart, subscription.billing_period);

  const { error: subscriptionError } = await admin
    .from("subscriptions")
    .update({
      provider: "mercado_pago",
      provider_subscription_id: input.preapprovalId ?? undefined,
      provider_payer_id: input.payerId ?? (preapproval?.payer_id ? String(preapproval.payer_id) : undefined),
      status: "active",
      started_at: subscription.started_at ?? periodStart,
      current_period_start: periodStart,
      current_period_end: periodEnd,
      last_payment_at: periodStart,
      updated_at: new Date().toISOString(),
    })
    .eq("id", subscription.id);

  if (subscriptionError) {
    console.error("Could not activate subscription from Mercado Pago:", subscriptionError);
    return;
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({ account_status: "active", updated_at: new Date().toISOString() })
    .eq("id", subscription.user_id)
    .eq("account_status", "payment_pending");

  if (profileError) {
    console.error("Could not activate profile from Mercado Pago:", profileError);
  }

  if (input.paymentId) {
    await admin.from("mercado_pago_payments").upsert({
      payment_id: input.paymentId,
      subscription_id: subscription.id,
      status: "approved",
      approved_at: periodStart,
      updated_at: new Date().toISOString(),
    }, { onConflict: "payment_id" });
  }
}

async function markPaymentFailure(preapprovalId: string | null | undefined, paymentId: string | null | undefined) {
  if (!preapprovalId) return;
  const admin = createAdminClient();
  const { data: subscription } = await admin
    .from("subscriptions")
    .select("id, status")
    .eq("provider_subscription_id", preapprovalId)
    .maybeSingle<{ id: string; status: string }>();

  if (!subscription) return;
  if (subscription.status === "active") {
    await admin
      .from("subscriptions")
      .update({ status: "past_due", updated_at: new Date().toISOString() })
      .eq("id", subscription.id);

    const { data: ownerSubscription } = await admin
      .from("subscriptions")
      .select("user_id")
      .eq("id", subscription.id)
      .maybeSingle<{ user_id: string }>();

    if (ownerSubscription?.user_id) {
      await admin
        .from("profiles")
        .update({ account_status: "payment_pending", updated_at: new Date().toISOString() })
        .eq("id", ownerSubscription.user_id);
    }
  }

  if (paymentId) {
    await admin.from("mercado_pago_payments").upsert({
      payment_id: paymentId,
      subscription_id: subscription.id,
      status: "rejected",
      updated_at: new Date().toISOString(),
    }, { onConflict: "payment_id" });
  }
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const body = (await request.json().catch(() => ({}))) as WebhookBody;
  const dataId =
    url.searchParams.get("data.id") ??
    url.searchParams.get("data_id") ??
    (body.data?.id != null ? String(body.data.id) : null);

  const validSignature = verifyMercadoPagoWebhookSignature({
    xSignature: request.headers.get("x-signature"),
    xRequestId: request.headers.get("x-request-id"),
    dataId,
  });

  if (!validSignature) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const type = url.searchParams.get("type") ?? body.type ?? "unknown";
  const action = body.action ?? "unknown";
  const eventKey = `${type}:${body.id ?? "no-id"}:${dataId ?? "no-data"}:${action}`;
  const admin = createAdminClient();
  const { error: eventError } = await admin.from("mercado_pago_webhook_events").insert({
    event_key: eventKey,
    event_type: type,
    resource_id: dataId,
    action,
    received_at: new Date().toISOString(),
  });

  if (eventError?.code === "23505") {
    return NextResponse.json({ ok: true, duplicate: true });
  }
  if (eventError) console.error("Could not persist Mercado Pago webhook event:", eventError);

  try {
    if (type === "subscription_preapproval" && dataId) {
      const preapproval = await getMercadoPagoPreapproval(dataId);
      const subscriptionId = preapproval.external_reference ?? null;

      let updateQuery = admin
        .from("subscriptions")
        .update({
          provider: "mercado_pago",
          provider_subscription_id: preapproval.id,
          provider_payer_id: preapproval.payer_id ? String(preapproval.payer_id) : null,
          updated_at: new Date().toISOString(),
        });

      if (subscriptionId) updateQuery = updateQuery.eq("id", subscriptionId);
      else updateQuery = updateQuery.eq("provider_subscription_id", preapproval.id);
      await updateQuery;

      if (preapproval.status === "cancelled") {
        const { data: cancelledSubscription } = await admin
          .from("subscriptions")
          .select("id, user_id")
          .eq("provider_subscription_id", preapproval.id)
          .maybeSingle<{ id: string; user_id: string }>();

        if (cancelledSubscription) {
          await admin
            .from("subscriptions")
            .update({
              status: "pending",
              provider: "manual",
              provider_subscription_id: null,
              provider_payer_id: null,
              updated_at: new Date().toISOString(),
            })
            .eq("id", cancelledSubscription.id);
          await admin
            .from("profiles")
            .update({ account_status: "payment_pending", updated_at: new Date().toISOString() })
            .eq("id", cancelledSubscription.user_id);
        }
      } else if (preapproval.status === "paused") {
        const { data: pausedSubscription } = await admin
          .from("subscriptions")
          .select("id, user_id")
          .eq("provider_subscription_id", preapproval.id)
          .maybeSingle<{ id: string; user_id: string }>();

        if (pausedSubscription) {
          await admin
            .from("subscriptions")
            .update({ status: "paused", updated_at: new Date().toISOString() })
            .eq("id", pausedSubscription.id);
          await admin
            .from("profiles")
            .update({ account_status: "suspended", updated_at: new Date().toISOString() })
            .eq("id", pausedSubscription.user_id);
        }
      }
    }

    if (type === "subscription_authorized_payment" && dataId) {
      const invoice = await getMercadoPagoAuthorizedPayment(dataId);
      const paymentStatus = invoice.payment?.status;
      const paymentId = invoice.payment?.id != null ? String(invoice.payment.id) : null;
      if (paymentStatus === "approved") {
        await activateSubscription({
          subscriptionId: invoice.external_reference ?? null,
          preapprovalId: invoice.preapproval_id ?? null,
          paymentId,
          approvedAt: invoice.debit_date ?? null,
        });
      } else if (paymentStatus === "rejected") {
        await markPaymentFailure(invoice.preapproval_id, paymentId);
      }
    }

    if (type === "payment" && dataId) {
      const payment = await getMercadoPagoPayment(dataId);
      if (payment.status === "approved") {
        await activateSubscription({
          subscriptionId: payment.external_reference ?? null,
          paymentId: String(payment.id),
          approvedAt: payment.date_approved ?? payment.date_created ?? null,
          payerId: payment.payer?.id != null ? String(payment.payer.id) : null,
        });
      }
    }

    await admin
      .from("mercado_pago_webhook_events")
      .update({ processed_at: new Date().toISOString() })
      .eq("event_key", eventKey);
  } catch (error) {
    console.error("Mercado Pago webhook processing error:", error);
    await admin
      .from("mercado_pago_webhook_events")
      .update({ processing_error: error instanceof Error ? error.message : "UNKNOWN", processed_at: new Date().toISOString() })
      .eq("event_key", eventKey);
    // Mercado Pago retries non-2xx. Return 500 so transient API/DB failures are retried.
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
