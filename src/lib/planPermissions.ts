export type PlanId =
  | "accommodation-individual"
  | "accommodation-professional"
  | "business"
  | "services";

export type EstablishmentCategory =
  | "accommodations"
  | "businesses"
  | "services";

type PlanRule = {
  label: string;
  allowedCategory: EstablishmentCategory;
  maxEstablishments: number;
};

const PLAN_RULES: Record<PlanId, PlanRule> = {
  "accommodation-individual": {
    label: "Alojamiento Individual",
    allowedCategory: "accommodations",
    maxEstablishments: 1,
  },

  "accommodation-professional": {
    label: "Alojamiento Profesional",
    allowedCategory: "accommodations",
    maxEstablishments: 5,
  },

  business: {
    label: "Negocios",
    allowedCategory: "businesses",
    maxEstablishments: 1,
  },

  services: {
    label: "Servicios",
    allowedCategory: "services",
    maxEstablishments: 1,
  },
};

export function getPlanRule(
  planId: PlanId | null,
): PlanRule | null {
  if (!planId) {
    return null;
  }

  return PLAN_RULES[planId];
}

export function getPlanLabel(
  planId: PlanId | null,
): string {
  return getPlanRule(planId)?.label ?? "Sin plan";
}

export function getPlanLimit(
  planId: PlanId | null,
): number {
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

  if (!rule) {
    return false;
  }

  if (rule.allowedCategory !== category) {
    return false;
  }

  return currentCount < rule.maxEstablishments;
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

  const remaining = Math.max(
    limit - currentCount,
    0,
  );

  return {
    used: currentCount,
    limit,
    remaining,
    reachedLimit:
      limit > 0 && currentCount >= limit,
  };
}