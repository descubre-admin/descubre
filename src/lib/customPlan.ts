import type { PricingPlanId } from "@/lib/pricing";

export type CustomModuleType =
  | "individual"
  | "complex"
  | "camping"
  | "business"
  | "service";

export type CustomPlanModule = {
  type: CustomModuleType;
  units: number;
  individualLocation?: "same" | "different";
  businessRelation?: "same-brand" | "different";
  serviceRelation?: "same-provider" | "different";
};

export type CustomBillingPeriod = "monthly" | "annual";

const CUSTOM_PLAN_RULES: Record<
  CustomModuleType,
  {
    label: string;
    basePrice: number;
    includedUnits: number;
    extraUnitPrice: number;
  }
> = {
  individual: {
    label: "Alojamiento",
    basePrice: 7000,
    includedUnits: 1,
    extraUnitPrice: 1500,
  },
  complex: {
    label: "Complejo",
    basePrice: 12000,
    includedUnits: 3,
    extraUnitPrice: 1500,
  },
  camping: {
    label: "Camping",
    basePrice: 12000,
    includedUnits: 3,
    extraUnitPrice: 1500,
  },
  business: {
    label: "Negocio",
    basePrice: 6000,
    includedUnits: 1,
    extraUnitPrice: 1500,
  },
  service: {
    label: "Servicio",
    basePrice: 4000,
    includedUnits: 1,
    extraUnitPrice: 2000,
  },
};

const MODULE_TYPES = new Set<CustomModuleType>([
  "individual",
  "complex",
  "camping",
  "business",
  "service",
]);

export function isCustomBillingPeriod(
  value: string | undefined,
): value is CustomBillingPeriod {
  return value === "monthly" || value === "annual";
}

export function getCustomModuleLabel(type: CustomModuleType): string {
  return CUSTOM_PLAN_RULES[type].label;
}

export function getCustomModulePrice(module: CustomPlanModule): number {
  if (module.type === "individual") {
    if (module.units <= 1) return 7000;
    if (module.individualLocation === "same") return 10000;
    return module.units * 7000;
  }
  if (module.type === "business") {
    if (module.units <= 1) return 6000;
    return module.businessRelation === "same-brand" ? 6000 + (module.units - 1) * 3000 : module.units * 6000;
  }
  if (module.type === "service") {
    if (module.units <= 1) return 4000;
    return module.serviceRelation === "same-provider" ? 4000 + (module.units - 1) * 2000 : module.units * 4000;
  }
  const rule = CUSTOM_PLAN_RULES[module.type];
  const extras = Math.max(module.units - rule.includedUnits, 0);
  return rule.basePrice + extras * rule.extraUnitPrice;
}

export function getCustomPlanMonthly(modules: CustomPlanModule[]): number {
  return modules.reduce(
    (total, module) => total + getCustomModulePrice(module),
    0,
  );
}

export const INDIVIDUAL_ANNUAL_PRICE = 60_000;
export const BUSINESS_ANNUAL_PRICE = 100_000;
export const SMALL_COMPLEX_ANNUAL_PRICE = 100_000;
export const LARGE_COMPLEX_ANNUAL_PRICE = 150_000;
export const EXTRA_COMPLEX_UNIT_ANNUAL_PRICE = 20_000;
export const ADDITIONAL_COMPLEX_DISCOUNT_PERCENT = 10;
export const MIN_COMPLEX_UNITS = 2;

export function getCustomModuleAnnualPrice(module: CustomPlanModule, additionalComplex = false): number {
  const extraUnits = Math.max(module.units - 1, 0);
  switch (module.type) {
    case "individual":
      return module.individualLocation === "same" && module.units === 2
        ? SMALL_COMPLEX_ANNUAL_PRICE
        : module.units * INDIVIDUAL_ANNUAL_PRICE;
    case "complex": {
      const price = module.units <= 3
        ? SMALL_COMPLEX_ANNUAL_PRICE
        : LARGE_COMPLEX_ANNUAL_PRICE + Math.max(module.units - 5, 0) * EXTRA_COMPLEX_UNIT_ANNUAL_PRICE;
      return additionalComplex ? price * (100 - ADDITIONAL_COMPLEX_DISCOUNT_PERCENT) / 100 : price;
    }
    case "business":
      return module.units * BUSINESS_ANNUAL_PRICE;
    case "service":
      return module.serviceRelation === "same-provider"
        ? 45_000 + extraUnits * 20_000
        : module.units * 45_000;
    case "camping":
      return getCustomModulePrice(module) * 8;
  }
}

export function getCustomPlanAnnualPrices(modules: CustomPlanModule[]): number[] {
  const firstComplex = modules.findIndex((module) => module.type === "complex");
  return modules.map((module, index) => getCustomModuleAnnualPrice(module, index > firstComplex));
}

export function getCustomPlanAnnual(modules: CustomPlanModule[]): number {
  return getCustomPlanAnnualPrices(modules).reduce((total, price) => total + price, 0);
}

export function serializeCustomPlan(modules: CustomPlanModule[]): string {
  return modules.map((module) => {
    const detail = module.type === "individual" ? module.individualLocation ?? "different" : module.type === "business" ? module.businessRelation ?? "different" : module.type === "service" ? module.serviceRelation ?? "different" : undefined;
    return `${module.type}:${module.units}${detail ? `:${detail}` : ""}`;
  }).join(",");
}

export function parseCustomPlan(
  value: string | undefined,
): CustomPlanModule[] | undefined {
  if (!value) return undefined;

  const entries = value.split(",");

  const seen = new Set<CustomModuleType>();
  const modules: CustomPlanModule[] = [];

  for (const entry of entries) {
    const [rawType, rawUnits, rawLocation, ...rest] = entry.split(":");
    if (rest.length > 0 || !rawType || !rawUnits) return undefined;

    const type = rawType as CustomModuleType;
    if (!MODULE_TYPES.has(type) || (type !== "complex" && seen.has(type))) return undefined;

    const units = Number(rawUnits);
    if (!Number.isInteger(units) || units < 1 || units > 999) {
      return undefined;
    }

    if (type === "complex" && units < MIN_COMPLEX_UNITS) return undefined;

    let individualLocation: "same" | "different" | undefined;
    let businessRelation: "same-brand" | "different" | undefined;
    let serviceRelation: "same-provider" | "different" | undefined;
    if (type === "individual") {
      individualLocation = rawLocation === "same" ? "same" : "different";
      if (individualLocation === "same" && units >= 3) return undefined;
    } else if (type === "business") {
      businessRelation = rawLocation === "same-brand" ? "same-brand" : "different";
    } else if (type === "service") {
      serviceRelation = rawLocation === "same-provider" ? "same-provider" : "different";
    } else if (rawLocation) return undefined;
    if (type === "camping") return undefined;

    seen.add(type);
    modules.push({ type, units, individualLocation, businessRelation, serviceRelation });
  }

  return modules;
}

export function buildCustomPlanRegisterUrl(
  modules: CustomPlanModule[],
  billing: CustomBillingPeriod,
): string {
  const params = new URLSearchParams({
    config: serializeCustomPlan(modules),
    billing,
  });

  return `/register?${params.toString()}`;
}

export function getLegacyPlanIdForCustomPlan(
  modules: CustomPlanModule[],
): PricingPlanId {
  const first = modules[0]?.type;

  switch (first) {
    // The legacy plan is now only a compatibility baseline (limit 1).
    // Exact limits for a custom plan live in account_category_permissions.
    case "individual":
    case "complex":
      return "accommodation-individual";
    case "business":
      return "business";
    case "service":
    default:
      return "services";
  }
}


export type CustomPlanCapacity = {
  individualAccommodations: number;
  complexes: number;
  complexUnits: number;
  businesses: number;
  services: number;
};

export function getCustomPlanCapacity(
  modules: CustomPlanModule[],
): CustomPlanCapacity {
  return modules.reduce<CustomPlanCapacity>(
    (capacity, module) => {
      switch (module.type) {
        case "individual":
          capacity.individualAccommodations += module.units;
          break;
        case "complex":
          capacity.complexes += 1;
          capacity.complexUnits += module.units;
          break;
        case "business":
          capacity.businesses += module.units;
          break;
        case "service":
          capacity.services += module.units;
          break;
      }

      return capacity;
    },
    {
      individualAccommodations: 0,
      complexes: 0,
      complexUnits: 0,
      businesses: 0,
      services: 0,
    },
  );
}

export type CustomPlanChangeKind =
  | "same"
  | "upgrade"
  | "downgrade"
  | "mixed";

export function getCustomPlanChangeKind(
  currentModules: CustomPlanModule[],
  nextModules: CustomPlanModule[],
): CustomPlanChangeKind {
  const current = getCustomPlanCapacity(currentModules);
  const next = getCustomPlanCapacity(nextModules);

  const keys = Object.keys(current) as (keyof CustomPlanCapacity)[];
  const hasIncrease = keys.some((key) => next[key] > current[key]);
  const hasDecrease = keys.some((key) => next[key] < current[key]);

  if (hasIncrease && hasDecrease) return "mixed";
  if (hasIncrease) return "upgrade";
  if (hasDecrease) return "downgrade";

  const currentPrice = getCustomPlanMonthly(currentModules);
  const nextPrice = getCustomPlanMonthly(nextModules);

  if (nextPrice > currentPrice) return "upgrade";
  if (nextPrice < currentPrice) return "downgrade";
  return "same";
}
