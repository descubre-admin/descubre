import Link from "next/link";
import {
  Clock3,
  FilePenLine,
  Megaphone,
  PauseCircle,
  Plus,
} from "lucide-react";

import { ManagedPromotionCard } from "@/components/dashboard/ManagedPromotionCard";
import { getSiteUrl } from "@/lib/siteUrl";
import type {
  ManagedPromotion,
  PromotionStatus,
} from "@/types/promotion";

type PromotionsSectionProps = {
  promotions: ManagedPromotion[];
};

export function PromotionsSection({
  promotions,
}: PromotionsSectionProps) {
  const counts = getPromotionCounts(promotions);
  const siteUrl = getSiteUrl().href;

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
              Promociones
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
              Mis promociones
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Administrá las promociones de todos tus comercios y alojamientos.
            </p>
          </div>

          <Link
            href="/dashboard/promotions/new"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0D2B45]"
          >
            <Plus className="size-4" aria-hidden />
            Nueva promoción
          </Link>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Activas"
            value={counts.active}
            icon={Megaphone}
            className="bg-emerald-50 text-emerald-700"
          />
          <SummaryCard
            label="Programadas"
            value={counts.scheduled}
            icon={Clock3}
            className="bg-blue-50 text-blue-700"
          />
          <SummaryCard
            label="Borradores"
            value={counts.draft}
            icon={FilePenLine}
            className="bg-slate-100 text-slate-700"
          />
          <SummaryCard
            label="Pausadas"
            value={counts.paused}
            icon={PauseCircle}
            className="bg-amber-50 text-amber-700"
          />
        </section>

        <section className="mt-8">
          {promotions.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {promotions.map((promotion) => (
                <ManagedPromotionCard
                  key={promotion.id}
                  promotion={promotion}
                  siteUrl={siteUrl}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <Megaphone className="size-7" aria-hidden />
              </span>
              <h2 className="mt-5 text-xl font-bold text-[#0D2B45]">
                Todavía no tenés promociones
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                Creá una promoción para destacar un comercio, alojamiento, producto o servicio.
              </p>
              <Link
                href="/dashboard/promotions/new"
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white transition hover:bg-[#0D2B45]"
              >
                <Plus className="size-4" aria-hidden />
                Crear promoción
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

type SummaryCardProps = {
  label: string;
  value: number;
  icon: typeof Megaphone;
  className: string;
};

function SummaryCard({
  label,
  value,
  icon: Icon,
  className,
}: SummaryCardProps) {
  return (
    <article className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`flex size-12 items-center justify-center rounded-2xl ${className}`}>
        <Icon className="size-6" aria-hidden />
      </span>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-3xl font-bold text-[#0D2B45]">{value}</p>
      </div>
    </article>
  );
}

function getPromotionCounts(
  promotions: ManagedPromotion[],
): Record<"active" | "scheduled" | "draft" | "paused", number> {
  const counts = {
    active: 0,
    scheduled: 0,
    draft: 0,
    paused: 0,
  };

  for (const promotion of promotions) {
    const status = getEffectiveStatus(promotion);

    if (status in counts) {
      counts[status as keyof typeof counts] += 1;
    }
  }

  return counts;
}

function getEffectiveStatus(
  promotion: ManagedPromotion,
): PromotionStatus {
  const now = Date.now();
  const startsAt = promotion.startsAt
    ? new Date(promotion.startsAt).getTime()
    : null;
  const endsAt = promotion.endsAt
    ? new Date(promotion.endsAt).getTime()
    : null;

  if (
    endsAt !== null &&
    endsAt <= now &&
    promotion.status !== "draft"
  ) {
    return "expired";
  }

  if (
    promotion.status === "scheduled" &&
    startsAt !== null &&
    startsAt <= now
  ) {
    return "active";
  }

  return promotion.status;
}
