"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Building2,
  CalendarDays,
  Eye,
  ImageIcon,
  Pause,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";

import {
  deletePromotionAction,
  setPromotionStatusAction,
} from "@/actions/promotionActions";
import { withSchedule } from "@/lib/promotionSchedule";
import type {
  ManagedPromotion,
  PromotionStatus,
} from "@/types/promotion";
import {
  getPublicBusinessPath,
  getPublicEstablishmentPath,
  getPublicServicePath,
} from "@/utils/publicEstablishmentPath";
import { PromotionActions } from "@/components/promotions/PromotionActions";
import { formatCurrency } from "@/utils/formatCurrency";
import { DeletePromotionDialog } from "@/components/promotions/DeletePromotionDialog";

const statusStyles: Record<
  PromotionStatus,
  {
    label: string;
    badgeClassName: string;
  }
> = {
  draft: {
    label: "Borrador",
    badgeClassName:
      "border-slate-200 bg-card/95 text-slate-700",
  },
  scheduled: {
    label: "Programada",
    badgeClassName:
      "border-orange-200 bg-orange-500 text-white",
  },
  active: {
    label: "Publicada",
    badgeClassName:
      "border-emerald-600 bg-emerald-600 text-white",
  },
  paused: {
    label: "Pausada",
    badgeClassName:
      "border-red-500 bg-red-500 text-white",
  },
  expired: {
    label: "Finalizada",
    badgeClassName:
      "border-slate-600 bg-slate-700 text-white",
  },
};

type ManagedPromotionCardProps = {
  promotion: ManagedPromotion;
  siteUrl?: string;
};

export function ManagedPromotionCard({
  promotion,
  siteUrl,
}: ManagedPromotionCardProps) {
  const router = useRouter();
  const [isPending, startTransition] =
    useTransition();
  const [message, setMessage] =
    useState<string | null>(null);

  const effectiveStatus =
    getEffectiveStatus(promotion);
  const status = statusStyles[effectiveStatus];
  const canPublish =
    effectiveStatus === "draft" ||
    effectiveStatus === "paused";
  const canPause = effectiveStatus === "active";
  const canShare = effectiveStatus === "active" &&
    (!promotion.startsAt || new Date(promotion.startsAt).getTime() <= Date.now());
  const [
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
  ] = useState(false);
  const publicPath =
    promotion.establishmentCategorySlug === "businesses"
      ? getPublicBusinessPath(
          promotion.citySlug,
          promotion.establishmentSlug,
        )
      : promotion.establishmentCategorySlug === "services"
        ? getPublicServicePath(
            promotion.citySlug,
            promotion.establishmentSlug,
          )
        : getPublicEstablishmentPath(
            promotion.citySlug,
            promotion.establishmentSlug,
          );

  function changeStatus(
    nextStatus: PromotionStatus,
  ): void {
    setMessage(null);

    startTransition(async () => {
      const result =
        await setPromotionStatusAction(
          promotion.id,
          nextStatus,
          promotion.updatedAt,
        );

      setMessage(result.message);
      router.refresh();
    });
  }

  function removePromotion(): void {
    setMessage(null);

    startTransition(async () => {
      const result =
        await deletePromotionAction(
          promotion.id,
        );

      setIsDeleteDialogOpen(false);
      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
        {promotion.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={promotion.imageUrl}
            alt={
              promotion.imageAlt ??
              promotion.title
            }
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-500 group-hover:scale-[1.025]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 dark:from-muted dark:to-card dark:text-muted-foreground">
            <ImageIcon
              className="size-9"
              aria-hidden
            />
            <span className="text-xs font-semibold">
              Sin imagen
            </span>
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15"
          aria-hidden
        />

        <span
          className={`absolute left-3 top-3 rounded-lg border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ${status.badgeClassName}`}
        >
          {status.label}
        </span>

        {canShare ? (
          <Link
            href={publicPath}
            aria-label="Ver publicación"
            title="Ver publicación"
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/70 bg-card/95 text-[#0D2B45] shadow-sm backdrop-blur transition hover:bg-card hover:text-[#127D8B]"
          >
            <Eye
              className="size-4"
              aria-hidden
            />
          </Link>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {getBenefitLabel(promotion) ? (
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#127D8B]">
                {getBenefitLabel(promotion)}
              </p>
            ) : null}

            <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-tight text-[#0D2B45]">
              {promotion.title}
            </h3>
          </div>
        </div>

        <div className="mt-4 space-y-2.5 text-sm text-slate-600">
          <div className="flex min-w-0 items-center gap-2">
            <Building2
              className="size-4 shrink-0 text-slate-400"
              aria-hidden
            />
            <span className="truncate font-medium">
              {promotion.establishmentName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays
              className="size-4 shrink-0 text-slate-400"
              aria-hidden
            />
            <span>{withSchedule(promotion, formatPeriod(promotion)) ?? "Sin fecha definida"}</span>
          </div>
        </div>

        {message ? (
          <p
            role="status"
            className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600"
          >
            {message}
          </p>
        ) : null}

        {canShare && siteUrl && (
          <PromotionActions
            audience="host"
            title={promotion.title}
            establishment={promotion.establishmentName}
            listingUrl={new URL(publicPath, siteUrl).href}
            promotionId={promotion.id}
            price={promotion.promotionalPrice === null
              ? null
              : formatCurrency(promotion.promotionalPrice, promotion.currencyCode)}
            period={withSchedule(promotion, formatPeriod(promotion, true))}
            description={[promotion.description, promotion.shortDescription].filter(Boolean).join("\n")}
            locality={promotion.citySlug === "reta" ? "Balneario Reta" : promotion.cityName}
            imageUrl={promotion.imageUrl}
            coverImageUrl={promotion.coverImageUrl}
            originalPrice={promotion.originalPrice !== null &&
              promotion.promotionalPrice !== null &&
              promotion.originalPrice > promotion.promotionalPrice
                ? formatCurrency(promotion.originalPrice, promotion.currencyCode)
                : null}
          />
        )}

        <div className="mt-auto flex items-center gap-1 border-t border-slate-100 pt-4">
          <Link
            href={`/dashboard/establishments/${promotion.establishmentId}/promotions/${promotion.id}/edit`}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-[#0D2B45] transition hover:bg-muted hover:text-[#127D8B]"
          >
            <Pencil
              className="size-4"
              aria-hidden
            />
            Editar
          </Link>

          {canPublish ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                changeStatus("active")
              }
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
            >
              <Play
                className="size-4"
                aria-hidden
              />
              Publicar
            </button>
          ) : null}

          {canPause ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                changeStatus("paused")
              }
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-60"
            >
              <Pause
                className="size-4"
                aria-hidden
              />
              Pausar
            </button>
          ) : null}


          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              setIsDeleteDialogOpen(true)
            }
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            aria-label="Eliminar promoción"
            title="Eliminar"
          >
            <Trash2
              className="size-4"
              aria-hidden
            />
          </button>
        </div>
      </div>
      </article>

      <DeletePromotionDialog
        isOpen={isDeleteDialogOpen}
        promotionTitle={promotion.title}
        isPending={isPending}
        onCancel={() =>
          setIsDeleteDialogOpen(false)
        }
        onConfirm={removePromotion}
      />
    </>
  );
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

function getBenefitLabel(
  promotion: ManagedPromotion,
): string | null {
  if (
    promotion.discountPercentage !== null &&
    promotion.discountPercentage > 0
  ) {
    return `${Math.round(promotion.discountPercentage)}% OFF`;
  }

  if (promotion.promotionalPrice !== null) {
    return "Precio especial";
  }

  return null;
}

function formatPeriod(
  promotion: ManagedPromotion,
  forStory = false,
): string | null {
  const formatter = new Intl.DateTimeFormat(
    "es-AR",
    {
      day: "2-digit",
      month: forStory ? "long" : "short",
      timeZone:
        "America/Argentina/Buenos_Aires",
    },
  );

  const startsAt = promotion.startsAt
    ? formatter.format(
        new Date(promotion.startsAt),
      )
    : null;
  const endsAt = promotion.endsAt
    ? formatter.format(
        new Date(promotion.endsAt),
      )
    : null;

  if (forStory) {
    if (startsAt && endsAt) return `Promo válida del ${startsAt} al ${endsAt}`;
    if (startsAt) return `Promo válida desde el ${startsAt}`;
    if (endsAt) return `Promo válida hasta el ${endsAt}`;
    return null;
  }

  if (startsAt && endsAt) {
    return `${startsAt} – ${endsAt}`;
  }

  if (startsAt) return `Desde ${startsAt}`;
  if (endsAt) return `Hasta ${endsAt}`;

  return "Sin fecha definida";
}