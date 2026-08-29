import { createClient } from "@/lib/supabase/server";
import { serializeCustomPlan, type CustomPlanModule } from "@/lib/customPlan";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";
import { getUserCategoryPermissions } from "@/services/categoryPermissionService";

type AccommodationModeRow = {
  establishments: {
    accommodation_mode: "individual" | "complex";
    accommodation_units: { id: string }[];
  };
};

export type LegacyPlanPrefill = {
  config: string;
  billing: BillingPeriod;
  needsAccommodationChoice: boolean;
};

export async function getLegacyPlanPrefill(
  userId: string,
  planId: PricingPlanId | null,
  billingPeriod: BillingPeriod | null,
): Promise<LegacyPlanPrefill | null> {
  if (!planId || !billingPeriod) return null;

  const supabase = await createClient();
  const permissions = await getUserCategoryPermissions(userId);
  const permissionLimit = (category: "accommodations" | "businesses" | "services") =>
    permissions.find((item) => item.category === category)?.maxEstablishments ?? 0;

  const modules: CustomPlanModule[] = [];
  let needsAccommodationChoice = false;

  if (planId === "business") {
    modules.push({
      type: "business",
      units: Math.max(permissionLimit("businesses"), 1),
      businessRelation: "different",
    });
  } else if (planId === "services") {
    modules.push({
      type: "service",
      units: Math.max(permissionLimit("services"), 1),
      serviceRelation: "different",
    });
  } else {
    const legacyLimit = planId === "accommodation-professional" ? 5 : 1;
    const accommodationLimit = Math.max(permissionLimit("accommodations"), legacyLimit);

    const { data, error } = await supabase
      .from("establishment_members")
      .select(`
        establishments!inner (
          accommodation_mode,
          categories!inner ( slug ),
          accommodation_units ( id )
        )
      `)
      .eq("user_id", userId)
      .eq("role", "owner")
      .eq("establishments.categories.slug", "accommodations")
      .returns<AccommodationModeRow[]>();

    if (error) {
      console.error("Could not infer legacy accommodation plan:", error);
    }

    const rows = data ?? [];
    const individualCount = rows.filter(
      (row) => row.establishments.accommodation_mode !== "complex",
    ).length;
    const complexRows = rows.filter(
      (row) => row.establishments.accommodation_mode === "complex",
    );

    if (complexRows.length > 0 && individualCount === 0) {
      const usedUnits = complexRows.reduce(
        (total, row) => total + (row.establishments.accommodation_units?.length ?? 0),
        0,
      );
      modules.push({ type: "complex", units: Math.max(usedUnits, 3) });
    } else if (individualCount > 0 && complexRows.length === 0) {
      modules.push({
        type: "individual",
        units: Math.max(individualCount, accommodationLimit),
        individualLocation: "different",
      });
    } else if (individualCount > 0 && complexRows.length > 0) {
      modules.push({
        type: "individual",
        units: Math.max(individualCount, 1),
        individualLocation: "different",
      });
      const usedUnits = complexRows.reduce(
        (total, row) => total + (row.establishments.accommodation_units?.length ?? 0),
        0,
      );
      modules.push({ type: "complex", units: Math.max(usedUnits, 3) });
    } else if (planId === "accommodation-professional") {
      // No real publications exist to tell us how the old 5-slot plan was intended.
      // Prefill 5 individual slots, but flag the UI so the user is told to choose.
      modules.push({
        type: "individual",
        units: accommodationLimit,
        individualLocation: "different",
      });
      needsAccommodationChoice = true;
    } else {
      modules.push({
        type: "individual",
        units: accommodationLimit,
        individualLocation: "different",
      });
    }
  }

  // Preserve any explicit legacy cross-category permissions too.
  if (planId !== "business" && permissionLimit("businesses") > 0) {
    modules.push({
      type: "business",
      units: permissionLimit("businesses"),
      businessRelation: "different",
    });
  }
  if (planId !== "services" && permissionLimit("services") > 0) {
    modules.push({
      type: "service",
      units: permissionLimit("services"),
      serviceRelation: "different",
    });
  }

  return {
    config: serializeCustomPlan(modules),
    billing: billingPeriod,
    needsAccommodationChoice,
  };
}
