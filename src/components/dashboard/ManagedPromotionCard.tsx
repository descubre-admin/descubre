"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  CalendarDays,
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
import type {
  ManagedPromotion,
  PromotionStatus,
} from "@/types/promotion";

const statusStyles: Record<
  PromotionStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Borrador",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
  scheduled: {
    label: "Programada",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  active: {
    label: "Activa",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  paused: {
    label: "Pausada",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  expired: {
    label: "Finalizada",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

type ManagedPromotionCardProps = {
  promotion: ManagedPromotion;
};

export function ManagedPromotionCard({
  promotion,
}: ManagedPromotionCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const effectiveStatus = getEffectiveStatus(promotion);
  const status = statusStyles[effectiveStatus];
  const canPublish =
    effectiveStatus === "draft" ||
    effectiveStatus === "paused";
  const canPause = effectiveStatus === "active";

  function changeStatus(status: PromotionStatus): void {
    setMessage(null);

    startTransition(async () => {
      const result = await setPromotionStatusAction(
        promotion.id,
        status,
        promotion.updatedAt,
      );

      setMessage(result.message);
      router.refresh();
    });
  }

  function removePromotion(): void {
    const confirmed = window.confirm(
      `¿Querés eliminar “${promotion.title}”? Esta acción no se puede deshacer.`,
    );

    if (!confirmed) return;

    setMessage(null);

    startTransition(async () => {
      const result = await deletePromotionAction(
        promotion.id,
      );

      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        {promotion.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={promotion.imageUrl}
            alt={promotion.imageAlt ?? promotion.title}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-slate-400">
            <ImageIcon className="size-10" aria-hidden />
          </div>
        )}

        <span
          className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#127D8B]">
          {promotion.establishmentName}
        </p>

        <h3 className="mt-2 line-clamp-2 text-xl font-bold text-[#0D2B45]">
          {promotion.title}
        </h3>

        {promotion.shortDescription ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
            {promotion.shortDescription}
          </p>
        ) : null}

        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays className="size-4" aria-hidden />
          <span>{formatPeriod(promotion)}</span>
        </div>

        {message ? (
          <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            {message}
          </p>
        ) : null}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link
            href={`/dashboard/establishments/${promotion.establishmentId}/promotions/${promotion.id}/edit`}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-[#0D2B45] transition hover:border-[#127D8B]"
          >
            <Pencil className="size-4" aria-hidden />
            Editar
          </Link>

          {canPublish ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => changeStatus("active")}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-3 text-sm font-semibold text-white transition hover:bg-[#0D2B45] disabled:opacity-60"
            >
              <Play className="size-4" aria-hidden />
              Publicar
            </button>
          ) : null}

          {canPause ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => changeStatus("paused")}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
            >
              <Pause className="size-4" aria-hidden />
              Pausar
            </button>
          ) : null}

          <button
            type="button"
            disabled={isPending}
            onClick={removePromotion}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 px-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
          >
            <Trash2 className="size-4" aria-hidden />
            Eliminar
          </button>
        </div>
      </div>
    </article>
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

function formatPeriod(
  promotion: ManagedPromotion,
): string {
  const formatter = new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  });

  const startsAt = promotion.startsAt
    ? formatter.format(new Date(promotion.startsAt))
    : null;
  const endsAt = promotion.endsAt
    ? formatter.format(new Date(promotion.endsAt))
    : null;

  if (startsAt && endsAt) return `${startsAt} al ${endsAt}`;
  if (startsAt) return `Desde ${startsAt}`;
  if (endsAt) return `Hasta ${endsAt}`;
  return "Sin fecha definida";
}
