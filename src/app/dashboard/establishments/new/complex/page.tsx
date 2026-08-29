import { redirect } from "next/navigation";

import { ComplexCreationWizard } from "@/components/dashboard/complex/ComplexCreationWizard";
import { createClient } from "@/lib/supabase/server";
import { getAllowedCategory } from "@/lib/planPermissions";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";
import { getActiveAmenitiesService } from "@/services/amenityService";
import { getUserCategoryPermissions } from "@/services/categoryPermissionService";
import { getEstablishmentFormOptions } from "@/services/catalogService";
import { resolvePlanEntitlement } from "@/services/planEntitlementService";
import { getActiveRubricsByCategory } from "@/services/rubricService";
import { getLatestSubscription } from "@/services/subscriptionService";
import { getCustomAccommodationEntitlement } from "@/services/customPlanEntitlementService";

type ComplexPageProps = {
  searchParams: Promise<{ category?: string; error?: string }>;
};

export default async function NewComplexPage({ searchParams }: ComplexPageProps) {
  const { category: requestedCategory, error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, subscription] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, selected_plan_id, billing_period")
      .eq("id", user.id)
      .maybeSingle<{
        role: "owner" | "admin";
        selected_plan_id: PricingPlanId | null;
        billing_period: BillingPeriod | null;
      }>(),
    getLatestSubscription(user.id),
  ]);

  const entitlement = resolvePlanEntitlement({
    subscription,
    legacyPlanId: profile?.selected_plan_id ?? null,
    legacyBillingPeriod: profile?.billing_period ?? null,
  });
  const allowedCategory = getAllowedCategory(entitlement.planId);
  const isAdmin = profile?.role === "admin";
  const extraPermissions = isAdmin ? [] : await getUserCategoryPermissions(user.id);
  const canCreateAccommodation =
    isAdmin ||
    allowedCategory === "accommodations" ||
    extraPermissions.some((permission) => permission.category === "accommodations");

  if (!canCreateAccommodation) redirect("/pricing#planes");

  const customAccommodation = await getCustomAccommodationEntitlement(user.id);
  if (customAccommodation && customAccommodation.complexEstablishments <= 0) {
    redirect("/dashboard/establishments/new?error=Tu plan a medida incluye alojamientos individuales, pero no un complejo.");
  }

  const [{ cities, categories }, amenities, rubrics] = await Promise.all([
    getEstablishmentFormOptions(),
    getActiveAmenitiesService(supabase),
    getActiveRubricsByCategory(supabase, "accommodations"),
  ]);

  const category = categories.find(
    (item) => item.slug === "accommodations" &&
      (!requestedCategory || requestedCategory === item.id || requestedCategory === item.slug),
  ) ?? categories.find((item) => item.slug === "accommodations");

  if (!category) redirect("/dashboard/establishments/new?error=No encontramos la categoría de alojamientos.");

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <ComplexCreationWizard
        categoryId={category.id}
        cities={cities.map((city) => ({ id: city.id, name: city.name }))}
        rubrics={rubrics}
        amenities={amenities}
        initialError={error}
      />
    </section>
  );
}
