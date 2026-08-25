import { redirect } from "next/navigation";

import { BusinessesSection } from "@/components/dashboard/BusinessesSection";
import { AccountSettingsSection } from "@/components/dashboard/AccountSettingsSection";
import { ServicesSection } from "@/components/dashboard/ServicesSection";
import { DashboardHome } from "@/components/dashboard/DashboardHome";
import { PromotionsSection } from "@/components/dashboard/PromotionsSection";
import { createClient } from "@/lib/supabase/server";
import { getManagedEstablishments } from "@/services/establishmentService";
import { getManagedPromotions } from "@/services/promotionService";
import { getLatestSubscription } from "@/services/subscriptionService";
import { resolvePlanEntitlement } from "@/services/planEntitlementService";
import { getAllowedCategory, getPlanLimit } from "@/lib/planPermissions";
import type { AccountStatus } from "@/lib/accountApproval";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";
import { AccommodationsSection } from "@/components/dashboard/AccommodationsSection";
import { AvailabilitySection } from "@/components/dashboard/AvailabilitySection";
import { getAccommodationBlockedPeriods } from "@/services/accommodationBlockedPeriodService";
import { getUserCategoryPermissions } from "@/services/categoryPermissionService";

type Profile = {
  first_name: string;
  last_name: string;
  role: "owner" | "admin";
  account_status: AccountStatus;
  selected_plan_id: PricingPlanId | null;
  billing_period: BillingPeriod | null;
  avatar_path: string | null;
};

type DashboardPageProps = {
  searchParams: Promise<{
    section?: string;
    message?: string;
    error?: string;
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { section = "inicio", message, error } = await searchParams;

  const [
    { data: profile, error: profileError },
    establishments,
    promotions,
    subscription,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "first_name, last_name, role, account_status, selected_plan_id, billing_period, avatar_path",
      )
      .eq("id", user.id)
      .maybeSingle<Profile>(),

    getManagedEstablishments(user.id),
    getManagedPromotions(user.id),
    getLatestSubscription(user.id),
  ]);

  if (profileError) {
    console.error(
      "Could not load profile:",
      profileError,
    );
  }

  const entitlement = resolvePlanEntitlement({
    subscription,
    legacyPlanId: profile?.selected_plan_id ?? null,
    legacyBillingPeriod: profile?.billing_period ?? null,
  });

  const firstName =
    profile?.first_name?.trim() ||
    String(
      user.user_metadata?.first_name ?? "",
    ).trim() ||
    "Usuario";

  const avatarUrl = profile?.avatar_path
    ? supabase.storage
        .from("profile-images")
        .getPublicUrl(profile.avatar_path).data.publicUrl
    : null;

  const allowedCategory = getAllowedCategory(entitlement.planId);
  const isAdmin = profile?.role === "admin";
  const additionalPermissions = isAdmin ? [] : await getUserCategoryPermissions(user.id);
  const allowedCategories = new Set([
    ...(allowedCategory ? [allowedCategory] : []),
    ...additionalPermissions.map((permission) => permission.category),
  ]);
  const primaryCategoryPermission = allowedCategory
    ? additionalPermissions.find((permission) => permission.category === allowedCategory)
    : undefined;
  const primaryCategoryLimit = Math.max(
    getPlanLimit(entitlement.planId),
    primaryCategoryPermission?.maxEstablishments ?? 0,
  );

  if (!isAdmin) {
    const allowedSections = new Set([
      "inicio",
      "configuracion",
      allowedCategories.size > 0 ? "promociones" : null,
      allowedCategories.has("businesses") ? "comercios" : null,
      allowedCategories.has("services") ? "servicios" : null,
      allowedCategories.has("accommodations") ? "alojamientos" : null,
      allowedCategories.has("accommodations") ? "disponibilidad" : null,
      allowedCategories.has("accommodations") ? "calendario" : null,
    ].filter(Boolean));

    if (!allowedSections.has(section)) {
      redirect("/dashboard");
    }
  }

  const businesses = establishments.filter(
    (establishment) =>
      establishment.categorySlug === "businesses",
  );

  const services = establishments.filter(
    (establishment) =>
      establishment.categorySlug === "services",
  );

  const accommodations = establishments.filter(
    (establishment) =>
      establishment.categorySlug ===
      "accommodations",
  );

  if (section === "comercios") {
    return (
      <BusinessesSection
        businesses={businesses}
      />
    );
  }

  if (section === "servicios") {
    return (
      <ServicesSection
        services={services}
      />
    );
  }

  if (section === "alojamientos") {
    return (
      <AccommodationsSection
        accommodations={accommodations}
      />
    );
  }

  if (section === "promociones") {
    return (
      <PromotionsSection promotions={promotions} />
    );
  }

  if (section === "disponibilidad" || section === "calendario") {
    const availability = await Promise.all(
      accommodations.map(async (establishment) => ({
        establishment,
        blockedPeriods: await getAccommodationBlockedPeriods(establishment.id),
      })),
    );

    return <AvailabilitySection accommodations={availability} />;
  }

  if (section === "configuracion") {
    return (
      <AccountSettingsSection
        firstName={profile?.first_name ?? firstName}
        lastName={profile?.last_name ?? ""}
        email={user.email ?? ""}
        planId={entitlement.planId}
        billingPeriod={entitlement.billingPeriod}
        avatarUrl={avatarUrl}
        message={message}
        error={error}
      />
    );
  }

  return (
    <DashboardHome
      firstName={firstName}
      businessesCount={businesses.length}
      servicesCount={services.length}
      accommodationsCount={
        accommodations.length
      }
      promotionsCount={promotions.length}
      establishments={establishments}
      planId={entitlement.planId}
      billingPeriod={entitlement.billingPeriod}
      subscription={subscription}
      primaryCategoryLimit={primaryCategoryLimit}
      categoryLimits={{
        accommodations: allowedCategories.has("accommodations")
          ? allowedCategory === "accommodations"
            ? primaryCategoryLimit
            : additionalPermissions.find((permission) => permission.category === "accommodations")?.maxEstablishments ?? 0
          : 0,
        businesses: allowedCategories.has("businesses")
          ? allowedCategory === "businesses"
            ? primaryCategoryLimit
            : additionalPermissions.find((permission) => permission.category === "businesses")?.maxEstablishments ?? 0
          : 0,
        services: allowedCategories.has("services")
          ? allowedCategory === "services"
            ? primaryCategoryLimit
            : additionalPermissions.find((permission) => permission.category === "services")?.maxEstablishments ?? 0
          : 0,
      }}
    />
  );
}

