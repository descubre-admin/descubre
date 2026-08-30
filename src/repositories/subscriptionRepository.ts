import type {
  BillingPeriod,
  PricingPlanId,
} from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import type {
  Subscription,
  SubscriptionStatus,
} from "@/types/subscription";

type SubscriptionRow = {
  id: string;
  user_id: string;
  plan_id: PricingPlanId;
  billing_period: BillingPeriod;
  status: SubscriptionStatus;
  amount_ars: number;
  provider: "manual" | "mercado_pago" | "bank_transfer";
  provider_subscription_id: string | null;
  provider_payer_id: string | null;
  started_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  last_payment_at: string | null;
  canceled_at: string | null;
  next_custom_plan_config: string | null;
  next_billing_period: BillingPeriod | null;
  next_amount_ars: number | null;
  change_effective_at: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

export async function findLatestSubscriptionByUserId(
  userId: string,
): Promise<Subscription | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subscriptions")
    .select(`
      id,
      user_id,
      plan_id,
      billing_period,
      status,
      amount_ars,
      provider,
      provider_subscription_id,
      provider_payer_id,
      started_at,
      current_period_start,
      current_period_end,
      last_payment_at,
      canceled_at,
      next_custom_plan_config,
      next_billing_period,
      next_amount_ars,
      change_effective_at,
      cancel_at_period_end,
      created_at,
      updated_at
    `)
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle<SubscriptionRow>();

  if (error) {
    throw new Error(
      `Could not load latest subscription: ${error.message}`,
    );
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    userId: data.user_id,
    planId: data.plan_id,
    billingPeriod: data.billing_period,
    status: data.status,
    amountArs: data.amount_ars,
    provider: data.provider,
    providerSubscriptionId:
      data.provider_subscription_id,
    providerPayerId:
      data.provider_payer_id,
    startedAt: data.started_at,
    currentPeriodStart:
      data.current_period_start,
    currentPeriodEnd:
      data.current_period_end,
    lastPaymentAt: data.last_payment_at,
    canceledAt: data.canceled_at,
    nextCustomPlanConfig: data.next_custom_plan_config,
    nextBillingPeriod: data.next_billing_period,
    nextAmountArs: data.next_amount_ars,
    changeEffectiveAt: data.change_effective_at,
    cancelAtPeriodEnd: data.cancel_at_period_end,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
