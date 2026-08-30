import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

import {
  getCustomModuleLabel,
  getCustomModulePrice,
  getCustomPlanCapacity,
  getCustomPlanChangeKind,
  getCustomPlanMonthly,
  isCustomBillingPeriod,
  parseCustomPlan,
  serializeCustomPlan,
} from "@/lib/customPlan";
import { createClient } from "@/lib/supabase/server";
import { scheduleCustomPlanChange } from "@/actions/customPlanActions";
import { getCurrentCustomPlan } from "@/services/currentCustomPlanService";
import { getCustomPlanChangeQuote } from "@/services/customPlanChangeService";

type ReviewPlanChangePageProps = {
  searchParams: Promise<{
    config?: string;
    billing?: string;
  }>;
};

type AccommodationUsageRow = {
  establishments: {
    id: string;
    accommodation_mode: "individual" | "complex";
    categories: { slug: string };
    accommodation_units: { id: string }[];
  };
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function changeKindLabel(kind: ReturnType<typeof getCustomPlanChangeKind>) {
  switch (kind) {
    case "upgrade":
      return "Ampliación";
    case "downgrade":
      return "Reducción";
    case "mixed":
      return "Cambio combinado";
    default:
      return "Sin cambios de capacidad";
  }
}

export default async function ReviewPlanChangePage({
  searchParams,
}: ReviewPlanChangePageProps) {
  const { config, billing } = await searchParams;
  const nextModules = parseCustomPlan(config);
  const nextBilling = isCustomBillingPeriod(billing) ? billing : undefined;

  if (!nextModules || !nextBilling) {
    redirect("/dashboard?section=plan");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const protectedCurrentPlan = await getCurrentCustomPlan(user.id);
  const currentModules = protectedCurrentPlan?.modules;

  if (!currentModules || !protectedCurrentPlan) {
    redirect("/dashboard?section=plan");
  }

  const currentBilling = protectedCurrentPlan.billingPeriod;

  let serverQuote;
  try {
    serverQuote = await getCustomPlanChangeQuote(serializeCustomPlan(nextModules), nextBilling);
  } catch (error) {
    console.error("Could not quote plan change:", error);
    redirect("/dashboard?section=plan&error=No pudimos calcular el cambio de plan.");
  }

  const [businessCountResult, serviceCountResult, accommodationUsageResult] =
    await Promise.all([
      supabase
        .from("establishment_members")
        .select(
          "establishment_id, establishments!inner(categories!inner(slug))",
          { count: "exact", head: true },
        )
        .eq("user_id", user.id)
        .eq("role", "owner")
        .eq("establishments.categories.slug", "businesses"),
      supabase
        .from("establishment_members")
        .select(
          "establishment_id, establishments!inner(categories!inner(slug))",
          { count: "exact", head: true },
        )
        .eq("user_id", user.id)
        .eq("role", "owner")
        .eq("establishments.categories.slug", "services"),
      supabase
        .from("establishment_members")
        .select(`
          establishments!inner (
            id,
            accommodation_mode,
            categories!inner ( slug ),
            accommodation_units ( id )
          )
        `)
        .eq("user_id", user.id)
        .eq("role", "owner")
        .eq("establishments.categories.slug", "accommodations")
        .returns<AccommodationUsageRow[]>(),
    ]);

  if (
    businessCountResult.error ||
    serviceCountResult.error ||
    accommodationUsageResult.error
  ) {
    console.error("Could not calculate current plan usage:", {
      business: businessCountResult.error,
      service: serviceCountResult.error,
      accommodations: accommodationUsageResult.error,
    });
    redirect("/dashboard?section=plan&error=No pudimos validar el uso actual del plan.");
  }

  const accommodationRows = accommodationUsageResult.data ?? [];
  const individualUsed = accommodationRows.filter(
    (row) => row.establishments.accommodation_mode !== "complex",
  ).length;
  const complexRows = accommodationRows.filter(
    (row) => row.establishments.accommodation_mode === "complex",
  );
  const complexesUsed = complexRows.length;
  const complexUnitsUsed = complexRows.reduce(
    (total, row) => total + (row.establishments.accommodation_units?.length ?? 0),
    0,
  );

  const usage = {
    individualAccommodations: individualUsed,
    complexes: complexesUsed,
    complexUnits: complexUnitsUsed,
    businesses: businessCountResult.count ?? 0,
    services: serviceCountResult.count ?? 0,
  };

  const currentCapacity = getCustomPlanCapacity(currentModules);
  const nextCapacity = getCustomPlanCapacity(nextModules);
  const kind = getCustomPlanChangeKind(currentModules, nextModules);

  const conflicts: string[] = [];

  if (usage.individualAccommodations > nextCapacity.individualAccommodations) {
    conflicts.push(
      `Tenés ${usage.individualAccommodations} alojamientos individuales y el nuevo plan permite ${nextCapacity.individualAccommodations}.`,
    );
  }

  if (usage.complexes > nextCapacity.complexes) {
    conflicts.push(
      `Tenés ${usage.complexes} complejo${usage.complexes === 1 ? "" : "s"} activo${usage.complexes === 1 ? "" : "s"} y el nuevo plan no alcanza para mantenerlo${usage.complexes === 1 ? "" : "s"}.`,
    );
  }

  if (usage.complexUnits > nextCapacity.complexUnits) {
    conflicts.push(
      `Actualmente usás ${usage.complexUnits} unidades de complejo y el nuevo plan permite ${nextCapacity.complexUnits}.`,
    );
  }

  if (usage.businesses > nextCapacity.businesses) {
    conflicts.push(
      `Tenés ${usage.businesses} negocios publicados y el nuevo plan permite ${nextCapacity.businesses}.`,
    );
  }

  if (usage.services > nextCapacity.services) {
    conflicts.push(
      `Tenés ${usage.services} servicios publicados y el nuevo plan permite ${nextCapacity.services}.`,
    );
  }

  const currentMonthly = protectedCurrentPlan.monthlyPriceArs;
  const nextMonthly = getCustomPlanMonthly(nextModules);
  const currentSelected =
    currentBilling === "annual" ? currentMonthly * 8 : currentMonthly;
  const nextSelected =
    nextBilling === "annual" ? nextMonthly * 8 : nextMonthly;

  const backParams = new URLSearchParams({
    config: serializeCustomPlan(nextModules),
    billing: nextBilling,
    source: "dashboard",
  });

  return (
    <section className="mx-auto max-w-5xl py-4">
      <Link
        href={`/pricing?${backParams.toString()}#planes`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Volver a modificar
      </Link>

      <div className="mt-5">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Cambio de plan
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Revisá el cambio antes de confirmarlo
        </h1>
        <p className="mt-2 text-muted-foreground">
          Descubre compara tu capacidad actual con la nueva y verifica que ninguna publicación quede fuera del plan.
        </p>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground/70">
            Plan actual
          </p>
          <p className="mt-2 text-2xl font-black text-foreground">
            {formatPrice(currentSelected)}
            <span className="ml-1 text-sm font-medium text-muted-foreground">
              /{currentBilling === "annual" ? "año" : "mes"}
            </span>
          </p>
          <div className="mt-5 space-y-3">
            {currentModules.map((module) => (
              <div key={module.type} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  {getCustomModuleLabel(module.type)}
                  {module.units > 1 ? ` · ${module.units}` : ""}
                </span>
                <span className="font-semibold text-foreground">
                  {formatPrice(getCustomModulePrice(module))}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-3xl border border-primary/30 bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Nuevo plan
            </p>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {changeKindLabel(kind)}
            </span>
          </div>
          <p className="mt-2 text-2xl font-black text-primary">
            {formatPrice(nextSelected)}
            <span className="ml-1 text-sm font-medium text-muted-foreground">
              /{nextBilling === "annual" ? "año" : "mes"}
            </span>
          </p>
          <div className="mt-5 space-y-3">
            {nextModules.map((module) => (
              <div key={module.type} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  {getCustomModuleLabel(module.type)}
                  {module.units > 1 ? ` · ${module.units}` : ""}
                </span>
                <span className="font-semibold text-foreground">
                  {formatPrice(getCustomModulePrice(module))}
                </span>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="mt-5 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-foreground">Así quedaría tu nuevo plan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Te mostramos sólo lo que forma parte del plan que estás armando.
        </p>

        <div className="mt-5 space-y-3">
          {nextCapacity.individualAccommodations > 0 ? (
            <div className="rounded-2xl bg-muted/40 p-4">
              <p className="font-semibold text-foreground">Alojamientos</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {usage.individualAccommodations} de {nextCapacity.individualAccommodations} utilizados
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">
                {Math.max(nextCapacity.individualAccommodations - usage.individualAccommodations, 0) > 0
                  ? `Te quedan ${Math.max(nextCapacity.individualAccommodations - usage.individualAccommodations, 0)} disponibles`
                  : "Capacidad completa"}
              </p>
            </div>
          ) : null}

          {nextCapacity.complexes > 0 ? (
            <div className="rounded-2xl bg-muted/40 p-4">
              <p className="font-semibold text-foreground">Complejo</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {nextCapacity.complexes === 1 ? "1 complejo contratado" : `${nextCapacity.complexes} complejos contratados`}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {usage.complexUnits} de {nextCapacity.complexUnits} unidades utilizadas
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">
                {Math.max(nextCapacity.complexUnits - usage.complexUnits, 0) > 0
                  ? `${Math.max(nextCapacity.complexUnits - usage.complexUnits, 0)} unidades disponibles`
                  : "Capacidad de unidades completa"}
              </p>
            </div>
          ) : null}

          {nextCapacity.businesses > 0 ? (
            <div className="rounded-2xl bg-muted/40 p-4">
              <p className="font-semibold text-foreground">Negocios</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {usage.businesses} de {nextCapacity.businesses} utilizados
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">
                {Math.max(nextCapacity.businesses - usage.businesses, 0) > 0
                  ? `Te quedan ${Math.max(nextCapacity.businesses - usage.businesses, 0)} disponibles`
                  : "Capacidad completa"}
              </p>
            </div>
          ) : null}

          {nextCapacity.services > 0 ? (
            <div className="rounded-2xl bg-muted/40 p-4">
              <p className="font-semibold text-foreground">Servicios</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {usage.services} de {nextCapacity.services} utilizados
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">
                {Math.max(nextCapacity.services - usage.services, 0) > 0
                  ? `Te quedan ${Math.max(nextCapacity.services - usage.services, 0)} disponibles`
                  : "Capacidad completa"}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-foreground">¿Cuándo se aplica este cambio?</h2>
        {serverQuote.billingPeriodChanges ? (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Como también cambiás la modalidad de pago, el nuevo plan se aplicará en tu próxima renovación. Hasta ese día conservás tu plan actual.
          </p>
        ) : serverQuote.changeKind === "downgrade" ? (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            La reducción se aplica en tu próxima renovación. Conservás hasta entonces todo lo que ya pagaste.
          </p>
        ) : serverQuote.amountDueNowArs > 0 ? (
          <div className="mt-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-sm text-muted-foreground">Para habilitar la capacidad agregada ahora, pagás sólo la parte proporcional restante de tu período actual.</p>
            <p className="mt-3 text-2xl font-black text-primary">{formatPrice(serverQuote.amountDueNowArs)} <span className="text-sm font-semibold text-muted-foreground">a pagar ahora</span></p>
            <p className="mt-2 text-sm text-muted-foreground">
              Tu renovación sigue siendo el {new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(serverQuote.currentPeriodEnd))}.
              Desde entonces el plan completo será de <span className="font-bold text-foreground">{formatPrice(serverQuote.nextAmountArs)}</span>/{nextBilling === "annual" ? "año" : "mes"}.
            </p>
            {nextBilling === "annual" ? <p className="mt-2 text-sm font-semibold text-primary">Conservás el beneficio anual de 12 meses pagando 8.</p> : null}
          </div>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">No hay importe adicional para cobrar ahora. El cambio se reflejará en tu próxima renovación.</p>
        )}
      </div>

      {conflicts.length > 0 ? (
        <div className="mt-5 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <h2 className="font-bold text-amber-950 dark:text-amber-100">
                Antes de cambiar tu plan
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-900/80 dark:text-amber-200/80">
                Hay publicaciones actuales que no entran en el nuevo plan. Resolvé estos puntos antes de continuar.
              </p>
              <ul className="mt-3 space-y-2 text-sm text-amber-950 dark:text-amber-100">
                {conflicts.map((conflict) => (
                  <li key={conflict}>• {conflict}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="font-bold text-emerald-950 dark:text-emerald-100">
                Todo listo para cambiar de plan
              </h2>
              <p className="mt-1 text-sm leading-6 text-emerald-900/80 dark:text-emerald-200/80">
                Tus publicaciones actuales entran dentro de la nueva capacidad.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Link
          href="/dashboard?section=plan"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border px-5 text-sm font-bold text-foreground hover:bg-muted"
        >
          Cancelar
        </Link>

        {serverQuote.amountDueNowArs > 0 ? (
          <button
            type="button"
            disabled
            title="La ampliación se habilitará cuando conectemos el cobro proporcional."
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground opacity-50 sm:w-auto"
          >
            Pago proporcional pendiente
            <ArrowRight className="size-4" />
          </button>
        ) : (
          <form action={scheduleCustomPlanChange}>
            <input type="hidden" name="config" value={serializeCustomPlan(nextModules)} />
            <input type="hidden" name="billing" value={nextBilling} />
            <button
              type="submit"
              disabled={conflicts.length > 0}
              title={conflicts.length > 0 ? "Resolvé los conflictos antes de continuar." : "El cambio se aplicará en tu próxima renovación."}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Programar cambio
              <ArrowRight className="size-4" />
            </button>
          </form>
        )}
      </div>

      {conflicts.length === 0 ? (
        <p className="mt-3 text-right text-xs text-muted-foreground">
          El plan vigente seguirá activo hasta la próxima renovación. Ese día se aplicará el cambio programado.
        </p>
      ) : null}
    </section>
  );
}
