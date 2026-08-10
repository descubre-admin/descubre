import { redirect } from "next/navigation";

import { BusinessesSection } from "@/components/dashboard/BusinessesSection";
import { ServicesSection } from "@/components/dashboard/ServicesSection";
import { DashboardHome } from "@/components/dashboard/DashboardHome";
import { PromotionsSection } from "@/components/dashboard/PromotionsSection";
import { createClient } from "@/lib/supabase/server";
import { getManagedEstablishments } from "@/services/establishmentService";
import { getManagedPromotions } from "@/services/promotionService";
import { getLatestSubscription } from "@/services/subscriptionService";
import { resolvePlanEntitlement } from "@/services/planEntitlementService";
import { AccommodationsSection } from "@/components/dashboard/AccommodationsSection";
import { AvailabilitySection } from "@/components/dashboard/AvailabilitySection";
import { getAccommodationBlockedPeriods } from "@/services/accommodationBlockedPeriodService";

type Profile = {
  first_name: string;
  last_name: string;
  role: "owner" | "admin";
  account_status: "pending" | "active" | "suspended";
  selected_plan_id:
    | "accommodation-individual"
    | "accommodation-professional"
    | "business"
    | "services"
    | null;
  billing_period:
    | "monthly"
    | "annual"
    | null;
};

type DashboardPageProps = {
  searchParams: Promise<{
    section?: string;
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

  const { section = "inicio" } = await searchParams;

  const [
    { data: profile, error: profileError },
    establishments,
    promotions,
    subscription,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "first_name, last_name, role, account_status, selected_plan_id, billing_period",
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
      <DashboardSectionPlaceholder
        title="Configuración"
        description="Acá vas a poder administrar los datos de tu cuenta."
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
    />
  );
}

type DashboardSectionPlaceholderProps = {
  title: string;
  description: string;
};

function DashboardSectionPlaceholder({
  title,
  description,
}: DashboardSectionPlaceholderProps) {
  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
          Panel de gestión
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
          {title}
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          {description}
        </p>
      </div>
    </main>
  );
}