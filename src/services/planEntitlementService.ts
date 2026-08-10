import type {
  BillingPeriod,
  PricingPlanId,
} from "@/lib/pricing";
import type { Subscription } from "@/types/subscription";

export type PlanEntitlement = {
  planId: PricingPlanId | null;
  billingPeriod: BillingPeriod | null;
  source: "subscription" | "legacy_profile" | "none";
};

export function resolvePlanEntitlement({
  subscription,
  legacyPlanId,
  legacyBillingPeriod,
}: {
  subscription: Subscription | null;
  legacyPlanId: PricingPlanId | null;
  legacyBillingPeriod: BillingPeriod | null;
}): PlanEntitlement {
  if (subscription?.status === "active") {
    return {
      planId: subscription.planId,
      billingPeriod: subscription.billingPeriod,
      source: "subscription",
    };
  }

  if (legacyPlanId) {
    return {
      planId: legacyPlanId,
      billingPeriod: legacyBillingPeriod,
      source: "legacy_profile",
    };
  }

  return { planId: null, billingPeriod: null, source: "none" };
}
