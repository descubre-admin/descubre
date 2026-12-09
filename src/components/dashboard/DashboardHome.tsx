/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  ImageIcon,
  Megaphone,
  Plus,
  Store,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import {
  getAllowedCategory,
  getPlanLabel,
  getPlanUsage,
} from "@/lib/planPermissions";
import type {
  BillingPeriod,
  EstablishmentCategory,
  PricingPlanId,
} from "@/lib/pricing";
import { getCustomModuleLabel } from "@/lib/customPlan";
import type { CurrentCustomPlan } from "@/services/currentCustomPlanService";
import type { ManagedEstablishment } from "@/types/managedEstablishment";
import type { Subscription, SubscriptionStatus } from "@/types/subscription";

type DashboardHomeProps = {
  firstName: string;
  businessesCount: number;
  servicesCount: number;
  accommodationsCount: number;
  promotionsCount: number;
  establishments: ManagedEstablishment[];
  planId: PricingPlanId | null;
  billingPeriod: BillingPeriod | null;
  subscription: Subscription | null;
  customPlan?: CurrentCustomPlan | null;
  complexesCount?: number;
  primaryCategoryLimit: number;
  categoryLimits: Record<EstablishmentCategory, number>;
};

function getSubscriptionStatusLabel(
  status: SubscriptionStatus | null,
): string {
  switch (status) {
    case "active":
      return "Activa";
    case "pending":
      return "Pendiente";
    case "past_due":
      return "Pago pendiente";
    case "paused":
      return "Pausada";
    case "canceled":
      return "Cancelada";
    case "expired":
      return "Vencida";
    default:
      return "Pendiente de activación";
  }
}

function formatSubscriptionDate(value: string | null): string | null {
  if (!value) return null;

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function getCategoryCopy(category: EstablishmentCategory | null) {
  switch (category) {
    case "businesses":
      return {
        title: "Comercios",
        singular: "comercio",
        plural: "comercios",
        section: "comercios",
        newLabel: "Nuevo comercio",
        limitLabel: "Límite de negocios alcanzado",
        icon: Store,
        iconClassName: "bg-emerald-50 text-emerald-600",
      };
    case "services":
      return {
        title: "Servicios",
        singular: "servicio",
        plural: "servicios",
        section: "servicios",
        newLabel: "Nuevo servicio",
        limitLabel: "Límite de servicios alcanzado",
        icon: Wrench,
        iconClassName: "bg-sky-50 text-sky-600",
      };
    case "accommodations":
      return {
        title: "Alojamientos",
        singular: "alojamiento",
        plural: "alojamientos",
        section: "alojamientos",
        newLabel: "Nuevo alojamiento",
        limitLabel: "Límite de alojamientos alcanzado",
        icon: BedDouble,
        iconClassName: "bg-violet-50 text-violet-600",
      };
    default:
      return null;
  }
}

export function DashboardHome({
  firstName,
  businessesCount,
  servicesCount,
  accommodationsCount,
  promotionsCount,
  establishments,
  planId,
  billingPeriod,
  subscription,
  customPlan,
  complexesCount = 0,
  primaryCategoryLimit,
  categoryLimits,
}: DashboardHomeProps) {
  const recentEstablishments = getRecentEstablishments(establishments);
  const allowedCategory = getAllowedCategory(planId);
  const categoryCopy = getCategoryCopy(allowedCategory);
  const currentPlanCount =
    allowedCategory === "accommodations"
      ? accommodationsCount
      : allowedCategory === "businesses"
        ? businessesCount
        : allowedCategory === "services"
          ? servicesCount
          : 0;
  const baseUsage = getPlanUsage({ planId, currentCount: currentPlanCount });
  const effectiveLimit = Math.max(baseUsage.limit, primaryCategoryLimit);
  const usage = {
    ...baseUsage,
    limit: effectiveLimit,
    remaining: Math.max(effectiveLimit - currentPlanCount, 0),
    reachedLimit: effectiveLimit > 0 && currentPlanCount >= effectiveLimit,
  };
  const hasReachedPlanLimit = usage.limit > 0 && usage.reachedLimit;
  const usageText = categoryCopy
    ? `${usage.used} de ${usage.limit} ${usage.limit === 1 ? categoryCopy.singular : categoryCopy.plural} ${usage.limit === 1 ? "utilizado" : "utilizados"}`
    : "Elegí un plan para comenzar";
  const complexModules = customPlan?.modules.filter((module) => module.type === "complex") ?? [];
  const hasComplex = complexModules.length > 0;
  const complexUnits = complexModules.reduce((sum, module) => sum + module.units, 0);
  const individualModule = customPlan?.modules.find((module) => module.type === "individual");
  const campingModule = customPlan?.modules.find((module) => module.type === "camping");
  const planLabel = customPlan
    ? customPlan.modules.map((module) => getCustomModuleLabel(module.type)).join(" + ")
    : getPlanLabel(planId);
  const effectiveBillingPeriod = customPlan?.billingPeriod ?? billingPeriod;
  const billingLabel =
    effectiveBillingPeriod === "annual"
      ? "Facturación anual"
      : effectiveBillingPeriod === "monthly"
        ? "Facturación mensual"
        : null;
  const subscriptionStatusLabel = getSubscriptionStatusLabel(
    subscription?.status ?? null,
  );
  const renewalDate = formatSubscriptionDate(
    subscription?.currentPeriodEnd ?? null,
  );
  const categoryCount = currentPlanCount;
  const accountCapacities: {
    category: string;
    label: string;
    singular: string;
    used: number;
    limit: number;
    icon: LucideIcon;
    detail?: string;
  }[] = [
    ...(hasComplex ? [{
      category: "complex",
      label: "Complejos",
      singular: "complejo",
      used: complexesCount,
      limit: complexModules.length,
      icon: BedDouble,
      detail: `${complexUnits} unidades contratadas en total`,
    }] : []),
    {
      category: "accommodations" as const,
      label: "Alojamientos",
      singular: "alojamiento",
      used: hasComplex ? accommodationsCount - complexesCount : accommodationsCount,
      limit: hasComplex
        ? (individualModule?.units ?? 0) + (campingModule?.units ?? 0)
        : categoryLimits.accommodations,
      icon: BedDouble,
    },
    {
      category: "businesses" as const,
      label: "Comercios",
      singular: "comercio",
      used: businessesCount,
      limit: categoryLimits.businesses,
      icon: Store,
    },
    {
      category: "services" as const,
      label: "Servicios",
      singular: "servicio",
      used: servicesCount,
      limit: categoryLimits.services,
      icon: Wrench,
    },
  ].filter((item) => item.limit > 0);

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
            ¡Hola, {firstName}! 👋
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Este es el resumen de tu actividad en Descubre.
          </p>
        </header>

        <section className="mt-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-slate-500">Plan actual</p>
              <h2 className="text-xl font-bold text-[#0D2B45]">
                {planLabel}
              </h2>
              {accountCapacities.length === 0 ? (
                <p className="text-sm text-slate-600">{usageText}</p>
              ) : null}
              {billingLabel ? (
                <p className="text-sm font-medium text-[#127D8B]">{billingLabel}</p>
              ) : null}

              {accountCapacities.length > 0 ? (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-[#0D2B45]">
                    Lo que podés publicar con tu cuenta
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {accountCapacities.map((item) => {
                      const Icon = item.icon;
                      const remaining = Math.max(item.limit - item.used, 0);

                      return (
                        <div
                          key={item.category}
                          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                        >
                          <div className="flex items-center gap-2">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-white text-[#127D8B] shadow-sm">
                              <Icon className="size-4" aria-hidden />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#0D2B45]">{item.label}</p>
                              <p className="text-xs text-slate-500">
                                {item.used} de {item.limit} utilizados
                              </p>
                            </div>
                          </div>
                          <p className="mt-2 text-xs font-medium text-[#127D8B]">
                            {remaining > 0
                              ? `Podés crear ${remaining} ${remaining === 1 ? item.singular : item.label.toLowerCase()} más`
                              : "Cupo completo"}
                          </p>
                          {item.detail ? (
                            <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-600">
                  Estado de suscripción:{" "}
                  <span className="font-semibold text-[#0D2B45]">
                    {subscriptionStatusLabel}
                  </span>
                </p>
                {renewalDate ? (
                  <p className="text-sm text-slate-600">
                    Próxima renovación:{" "}
                    <span className="font-semibold text-[#0D2B45]">{renewalDate}</span>
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          {categoryCopy ? (
            <SummaryCard
              title={categoryCopy.title}
              count={categoryCount}
              helper={`${categoryCount} ${categoryCount === 1 ? categoryCopy.singular : categoryCopy.plural} ${categoryCount === 1 ? "registrado" : "registrados"}`}
              href={`/dashboard?section=${categoryCopy.section}`}
              icon={categoryCopy.icon}
              iconClassName={categoryCopy.iconClassName}
            />
          ) : null}

          {planId ? (
            <SummaryCard
              title="Promociones"
              count={promotionsCount}
              helper={
                promotionsCount === 1
                  ? "1 promoción registrada"
                  : `${promotionsCount} promociones registradas`
              }
              href="/dashboard?section=promociones"
              icon={Megaphone}
              iconClassName="bg-orange-50 text-orange-500"
            />
          ) : null}
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.35fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-[#0D2B45]">Acciones rápidas</h2>
              <p className="mt-1 text-sm text-slate-600">
                Accesos directos a las tareas más frecuentes.
              </p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              {planId === null ? (
                <QuickAction
                  href="/pricing"
                  label="Elegir un plan"
                  icon={ArrowRight}
                  iconClassName="bg-cyan-50 text-[#127D8B]"
                />
              ) : null}

              {categoryCopy && allowedCategory ? (
                <QuickAction
                  href={
                    hasReachedPlanLimit
                      ? "/pricing"
                      : `/dashboard/establishments/new?category=${allowedCategory}`
                  }
                  label={hasReachedPlanLimit ? categoryCopy.limitLabel : categoryCopy.newLabel}
                  icon={categoryCopy.icon}
                  iconClassName={categoryCopy.iconClassName}
                />
              ) : null}

              {planId ? (
                <QuickAction
                  href="/dashboard?section=promociones"
                  label="Ver promociones"
                  icon={Megaphone}
                  iconClassName="bg-orange-50 text-orange-500"
                />
              ) : null}

              {allowedCategory === "accommodations" ? (
                <QuickAction
                  href="/dashboard?section=disponibilidad"
                  label="Ver disponibilidad"
                  icon={CalendarDays}
                  iconClassName="bg-blue-50 text-blue-600"
                />
              ) : null}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#0D2B45]">Continuá donde lo dejaste</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Retomá rápidamente tus publicaciones recientes o pendientes.
                </p>
              </div>

              {categoryCopy ? (
                <Link
                  href={`/dashboard?section=${categoryCopy.section}`}
                  className="shrink-0 text-sm font-semibold text-[#127D8B] hover:text-[#0D2B45]"
                >
                  Ver todos
                </Link>
              ) : null}
            </div>

            {recentEstablishments.length > 0 ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {recentEstablishments.map((establishment) => (
                  <ContinueCard key={establishment.id} establishment={establishment} />
                ))}
              </div>
            ) : (
              <div className="mt-6 flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#127D8B] shadow-sm">
                  <Plus className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-bold text-[#0D2B45]">Todavía no tenés publicaciones</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                  {categoryCopy
                    ? `Creá tu primer ${categoryCopy.singular} para comenzar a administrarlo desde acá.`
                    : "Elegí un plan para comenzar a publicar en Descubre."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

type SummaryCardProps = {
  title: string;
  count: number;
  helper: string;
  href: string;
  icon: LucideIcon;
  iconClassName: string;
};

function SummaryCard({
  title,
  count,
  helper,
  href,
  icon: Icon,
  iconClassName,
}: SummaryCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <span
        className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${iconClassName}`}
      >
        <Icon className="size-7" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-600">
          {title}
        </p>

        <p className="mt-1 text-3xl font-bold text-[#0D2B45]">
          {count}
        </p>

        <p className="mt-1 text-sm font-medium text-[#127D8B]">
          {helper}
        </p>
      </div>

      <ArrowRight className="size-5 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#127D8B]" />
    </Link>
  );
}

type QuickActionProps = {
  href: string;
  label: string;
  icon: LucideIcon;
  iconClassName: string;
};

function QuickAction({
  href,
  label,
  icon: Icon,
  iconClassName,
}: QuickActionProps) {
  return (
    <Link
      href={href}
      className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#0D2B45] transition hover:border-[#127D8B]/40 hover:bg-muted"
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
      >
        <Icon className="size-5" aria-hidden />
      </span>

      {label}
    </Link>
  );
}

type ContinueCardProps = {
  establishment: ManagedEstablishment;
};

function ContinueCard({
  establishment,
}: ContinueCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
        {establishment.coverImageUrl ? (
          <img
            src={establishment.coverImageUrl}
            alt={
              establishment.coverImageAlt ??
              `Foto de ${establishment.name}`
            }
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-slate-400">
            <ImageIcon className="size-8" aria-hidden />
          </div>
        )}

        <div className="absolute left-3 top-3">
          <StatusBadge status={establishment.status} />
        </div>
      </div>

      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#127D8B]">
          {establishment.categoryName}
        </p>

        <h3 className="mt-1 line-clamp-1 font-bold text-[#0D2B45]">
          {establishment.name}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {establishment.cityName}
        </p>

        <Link
          href={`/dashboard/establishments/${establishment.id}`}
          className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-[#0D2B45] transition hover:border-[#127D8B] hover:text-[#127D8B]"
        >
          Administrar

          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

function getRecentEstablishments(
  establishments: ManagedEstablishment[],
): ManagedEstablishment[] {
  const priorityStatuses = new Set([
    "draft",
    "rejected",
    "paused",
  ]);

  return [...establishments]
    .sort((first, second) => {
      const firstHasPriority = priorityStatuses.has(
        first.status,
      );
      const secondHasPriority = priorityStatuses.has(
        second.status,
      );

      if (firstHasPriority !== secondHasPriority) {
        return firstHasPriority ? -1 : 1;
      }

      return (
        new Date(second.updatedAt).getTime() -
        new Date(first.updatedAt).getTime()
      );
    })
    .slice(0, 3);
}
