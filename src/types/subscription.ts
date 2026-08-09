import type {
  BillingPeriod,
  PricingPlanId,
} from "@/lib/pricing";

export type SubscriptionStatus =
  | "pending"
  | "active"
  | "past_due"
  | "paused"
  | "canceled"
  | "expired";

export type Subscription = {
  id: string;
  userId: string;
  planId: PricingPlanId;
  billingPeriod: BillingPeriod;
  status: SubscriptionStatus;
  amountArs: number;
  provider: "mercado_pago";
  providerSubscriptionId: string | null;
  providerPayerId: string | null;
  startedAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  lastPaymentAt: string | null;
  canceledAt: string | null;
  createdAt: string;
  updatedAt: string;
};
