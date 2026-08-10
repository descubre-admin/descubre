import {
  getPricingPlan,
  type EstablishmentCategory,
  type PricingPlanId,
} from "@/lib/pricing";

export type PlanId = PricingPlanId;
export type { EstablishmentCategory };

export function getPlanRule(planId: PlanId | null) {
  if (!planId) return null;

  const plan = getPricingPlan(planId);
  if (!plan) return null;

  return {
    label: plan.title,
    allowedCategory: plan.allowedCategory,
    maxEstablishments: plan.maxEstablishments,
  };
}

export function getPlanLabel(planId: PlanId | null): string {
  return getPlanRule(planId)?.label ?? "Sin plan";
}

export function getPlanLimit(planId: PlanId | null): number {
  return getPlanRule(planId)?.maxEstablishments ?? 0;
}

export function getAllowedCategory(
  planId: PlanId | null,
): EstablishmentCategory | null {
  return getPlanRule(planId)?.allowedCategory ?? null;
}

export function canCreateEstablishment({
  planId,
  category,
  currentCount,
}: {
  planId: PlanId | null;
  category: EstablishmentCategory;
  currentCount: number;
}): boolean {
  const rule = getPlanRule(planId);
  return Boolean(
    rule &&
      rule.allowedCategory === category &&
      currentCount < rule.maxEstablishments,
  );
}

export function getPlanUsage({
  planId,
  currentCount,
}: {
  planId: PlanId | null;
  currentCount: number;
}): {
  used: number;
  limit: number;
  remaining: number;
  reachedLimit: boolean;
} {
  const limit = getPlanLimit(planId);
  const remaining = Math.max(limit - currentCount, 0);

  return {
    used: currentCount,
    limit,
    remaining,
    reachedLimit: limit > 0 && currentCount >= limit,
  };
}
