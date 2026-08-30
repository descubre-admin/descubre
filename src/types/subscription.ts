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
  provider: "manual" | "mercado_pago" | "bank_transfer";
  providerSubscriptionId: string | null;
  providerPayerId: string | null;
  startedAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  lastPaymentAt: string | null;
  canceledAt: string | null;
  nextCustomPlanConfig: string | null;
  nextBillingPeriod: BillingPeriod | null;
  nextAmountArs: number | null;
  changeEffectiveAt: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
};
