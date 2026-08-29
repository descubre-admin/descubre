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
import { getCustomModuleLabel, getCustomModulePrice } from "@/lib/customPlan";
import Link from "next/link";
import { getCurrentCustomPlan } from "@/services/currentCustomPlanService";
import { getLegacyPlanPrefill } from "@/services/legacyPlanPrefillService";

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
      "plan",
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

  if (section === "plan") {
    const protectedCustomPlan = await getCurrentCustomPlan(user.id);
    const customModules = protectedCustomPlan?.modules;
    const customBilling = protectedCustomPlan?.billingPeriod ?? "monthly";

    if (!customModules || !protectedCustomPlan) {
      const legacyPrefill = await getLegacyPlanPrefill(
        user.id,
        entitlement.planId,
        entitlement.billingPeriod,
      );
      const legacyPlanHref = legacyPrefill
        ? `/pricing?${new URLSearchParams({
            config: legacyPrefill.config,
            billing: legacyPrefill.billing,
            source: "legacy-dashboard",
            legacyChoice: legacyPrefill.needsAccommodationChoice ? "1" : "0",
          }).toString()}#planes`
        : "/pricing";

      return (
        <section className="mx-auto max-w-4xl py-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Mi plan</p>
            <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">Tu plan actual</h1>
            <p className="mt-3 text-muted-foreground">Tu cuenta pertenece al sistema de planes anterior. Sigue funcionando sin cambios.</p>
            <Link href={legacyPlanHref} className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Ver nuevos planes</Link>
            {legacyPrefill ? (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Vamos a abrir el configurador con tu plan actual precargado para que no tengas que empezar de cero.
              </p>
            ) : null}
          </div>
        </section>
      );
    }

    const monthlyPrice = protectedCustomPlan.monthlyPriceArs;
    const annualPrice = protectedCustomPlan.annualPriceArs;
    const config = protectedCustomPlan.config;
    const modifyHref = `/pricing?${new URLSearchParams({
      config,
      billing: customBilling,
      source: "dashboard",
    }).toString()}#planes`;
    const counts = { accommodations: accommodations.length, businesses: businesses.length, services: services.length };
    const formatPrice = (value: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
    const formatDate = (value: string | null | undefined) => value ? new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value)) : "—";

    return (
      <section className="mx-auto max-w-5xl py-4">
        {message ? (
          <div className="mb-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
            {message}
          </div>
        ) : null}
        {error ? (
          <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Mi plan</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Administrá tu plan Descubre</h1>
            <p className="mt-2 text-muted-foreground">Revisá lo contratado, cuánto estás usando y modificá tu capacidad cuando lo necesites.</p>
          </div>
          <Link href={modifyHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90">Modificar mi plan</Link>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold text-foreground">Capacidad contratada</h2>
            <div className="mt-5 space-y-3">
              {customModules.map((module) => {
                const category = module.type === "business" ? "businesses" : module.type === "service" ? "services" : "accommodations";
                const used = counts[category];
                const limit = module.type === "complex" ? 1 : module.units;
                return (
                  <div key={module.type} className="rounded-2xl border border-border bg-muted/40 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-foreground">{getCustomModuleLabel(module.type)}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{module.type === "complex" ? `${module.units} unidades contratadas` : `${used} de ${limit} publicaciones utilizadas`}</p>
                      </div>
                      <p className="font-bold text-foreground">{formatPrice(getCustomModulePrice(module))}<span className="text-xs font-medium text-muted-foreground">/mes</span></p>
                    </div>
                    {module.type !== "complex" ? <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min((used / Math.max(limit, 1)) * 100, 100)}%` }} /></div> : null}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="h-fit rounded-3xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm font-semibold text-muted-foreground">Total de tu plan</p>
            <p className="mt-2 text-3xl font-black text-primary">{formatPrice(customBilling === "annual" ? annualPrice : monthlyPrice)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{customBilling === "annual" ? "por año" : "por mes"}</p>
            {customBilling === "annual" ? <p className="mt-4 rounded-xl bg-primary/5 p-3 text-sm font-medium text-primary">Pagás 8 meses y usás Descubre durante 12.</p> : null}
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">Precio mensual de referencia: <span className="font-bold text-foreground">{formatPrice(monthlyPrice)}</span></p>
              <p className="mt-2 text-sm text-muted-foreground">Anual: <span className="font-bold text-foreground">{formatPrice(annualPrice)}</span></p>
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <h3 className="text-sm font-bold text-foreground">Fechas de tu suscripción</h3>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3"><dt className="text-muted-foreground">Contratado</dt><dd className="font-semibold text-foreground">{formatDate(subscription?.startedAt ?? subscription?.createdAt)}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="text-muted-foreground">Período actual</dt><dd className="text-right font-semibold text-foreground">{formatDate(subscription?.currentPeriodStart)} → {formatDate(subscription?.currentPeriodEnd)}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="text-muted-foreground">Próxima renovación</dt><dd className="font-semibold text-primary">{formatDate(subscription?.currentPeriodEnd)}</dd></div>
              </dl>
            </div>

            {subscription?.nextCustomPlanConfig && subscription.changeEffectiveAt ? (
              <div className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Cambio programado</p>
                <p className="mt-2 text-sm text-foreground">Nuevo monto: <span className="font-bold">{subscription.nextAmountArs ? formatPrice(subscription.nextAmountArs) : "—"}</span></p>
                <p className="mt-1 text-sm text-muted-foreground">Se aplicará el {formatDate(subscription.changeEffectiveAt)}.</p>
              </div>
            ) : null}
          </aside>
        </div>
      </section>
    );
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

