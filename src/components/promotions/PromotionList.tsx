"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Megaphone,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";

import {
  deletePromotionAction,
  setPromotionStatusAction,
} from "@/actions/promotionActions";
import { formatCurrency } from "@/utils/formatCurrency";
import { withSchedule } from "@/lib/promotionSchedule";
import type { Promotion, PromotionStatus } from "@/types/promotion";

type PromotionListProps = {
  establishmentId: string;
  promotions: Promotion[];
};

type Feedback = {
  type: "success" | "error";
  message: string;
} | null;

type PromotionStatusConfig = {
  label: string;
  className: string;
};

const promotionStatusConfig: Record<PromotionStatus, PromotionStatusConfig> = {
  draft: {
    label: "Borrador",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
  scheduled: {
    label: "Programada",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  active: {
    label: "Publicada",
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

function formatPromotionDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}

function getEffectiveStatus(promotion: Promotion): PromotionStatus {
  const now = Date.now();
  const startsAt = promotion.startsAt ? new Date(promotion.startsAt).getTime() : null;
  const endsAt = promotion.endsAt ? new Date(promotion.endsAt).getTime() : null;

  if (endsAt !== null && endsAt <= now && promotion.status !== "draft") {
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

function getStatusMessage(promotion: Promotion, status: PromotionStatus): string {
  const startsAt = formatPromotionDate(promotion.startsAt);
  const endsAt = formatPromotionDate(promotion.endsAt);

  if (status === "active") {
    return endsAt ? `Visible hasta el ${endsAt}` : "Visible actualmente";
  }
  if (status === "scheduled") {
    return startsAt ? `Se publicará el ${startsAt}` : "Pendiente de fecha de publicación";
  }
  if (status === "paused") {
    return "No está visible para los visitantes";
  }
  if (status === "expired") {
    return endsAt ? `Finalizó el ${endsAt}` : "La promoción ya finalizó";
  }
  return "Guardada para continuar más adelante";
}

function getPromotionPeriod(promotion: Promotion): string | null {
  const startsAt = formatPromotionDate(promotion.startsAt);
  const endsAt = formatPromotionDate(promotion.endsAt);

  if (startsAt && endsAt) return `${startsAt} al ${endsAt}`;
  if (startsAt) return `Desde el ${startsAt}`;
  if (endsAt) return `Hasta el ${endsAt}`;
  return null;
}

export function PromotionList({
  establishmentId,
  promotions,
}: PromotionListProps) {
  const [pendingPromotionId, setPendingPromotionId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(
    promotionId: string,
    status: PromotionStatus,
    expectedUpdatedAt: string,
  ) {
    setFeedback(null);
    setOpenMenuId(null);
    setPendingPromotionId(promotionId);

    startTransition(async () => {
      try {
        const result = await setPromotionStatusAction(
          promotionId,
          status,
          expectedUpdatedAt,
        );
        setFeedback({
          type: result.success ? "success" : "error",
          message: result.message,
        });
      } catch (error) {
        console.error("No se pudo actualizar la promoción:", error);
        setFeedback({
          type: "error",
          message: "No se pudo actualizar la promoción. Intentá nuevamente.",
        });
      } finally {
        setPendingPromotionId(null);
      }
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;

    const promotionId = deleteTarget.id;
    setFeedback(null);
    setPendingPromotionId(promotionId);

    startTransition(async () => {
      try {
        const result = await deletePromotionAction(promotionId);
        if (result.success) {
          setDeleteTarget(null);
        }
        setFeedback({
          type: result.success ? "success" : "error",
          message: result.message,
        });
      } catch (error) {
        console.error("No se pudo eliminar la promoción:", error);
        setFeedback({
          type: "error",
          message: "No se pudo eliminar la promoción. Intentá nuevamente.",
        });
      } finally {
        setPendingPromotionId(null);
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Promociones
          </p>
          <h2 className="mt-2 text-xl font-bold text-foreground">
            Promociones del establecimiento
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Publicá beneficios claros y controlá rápidamente qué está visible.
          </p>
        </div>

        <Link
          href={`/dashboard/establishments/${establishmentId}/promotions/new`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173C59] sm:w-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          Nueva promoción
        </Link>
      </div>

      {feedback && (
        <div
          role="status"
          className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          ) : (
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          )}
          <span className="flex-1">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar mensaje"
            className="rounded-md p-1 transition hover:bg-black/5"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {promotions.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-background/50 px-5 py-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Megaphone className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-bold text-foreground">
            Todavía no hay promociones
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Creá una oferta para atraer consultas y destacar una fecha o beneficio especial.
          </p>
          <Link
            href={`/dashboard/establishments/${establishmentId}/promotions/new`}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-background"
          >
            <Plus className="size-4" aria-hidden="true" />
            Crear primera promoción
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {promotions.map((promotion) => {
            const effectiveStatus = getEffectiveStatus(promotion);
            const status = promotionStatusConfig[effectiveStatus];
            const period = withSchedule(promotion, getPromotionPeriod(promotion));
            const isThisPromotionPending =
              isPending && pendingPromotionId === promotion.id;
            const canPublish =
              effectiveStatus === "draft" ||
              effectiveStatus === "paused";
            const canPause = effectiveStatus === "active";
            const needsNewDates = effectiveStatus === "expired";

            return (
              <article
                key={promotion.id}
                className="rounded-2xl border border-border bg-background/30 p-4 transition hover:border-primary/25 sm:p-5"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${status.className}`}>
                        {status.label}
                      </span>
                      {promotion.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-yellow-200 bg-yellow-50 px-2.5 py-1 text-xs font-semibold text-yellow-700">
                          <Star className="size-3.5" aria-hidden="true" />
                          Destacada
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-foreground">
                      {promotion.title}
                    </h3>

                    <div className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                      <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{getStatusMessage(promotion, effectiveStatus)}</span>
                    </div>

                    {promotion.shortDescription && (
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {promotion.shortDescription}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                      {promotion.promotionalPrice != null && (
                        <span className="font-bold text-foreground">
                          {formatCurrency(promotion.promotionalPrice, promotion.currencyCode)}
                        </span>
                      )}
                      {period && (
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays className="size-4" aria-hidden="true" />
                          {period}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 lg:justify-end">
                    <Link
                      href={`/dashboard/establishments/${establishmentId}/promotions/${promotion.id}/edit`}
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-background sm:flex-none"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      Editar
                    </Link>

                    {needsNewDates && (
                      <Link
                        href={`/dashboard/establishments/${establishmentId}/promotions/${promotion.id}/edit`}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#173C59] sm:flex-none"
                      >
                        <CalendarDays className="size-4" aria-hidden="true" />
                        Renovar fechas
                      </Link>
                    )}

                    {canPublish && (
                      <button
                        type="button"
                        disabled={isThisPromotionPending}
                        onClick={() =>
                          handleStatusChange(
                            promotion.id,
                            "active",
                            promotion.updatedAt,
                          )
                        }
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#173C59] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                      >
                        <Play className="size-4" aria-hidden="true" />
                        {isThisPromotionPending ? "Publicando..." : "Publicar"}
                      </button>
                    )}

                    {canPause && (
                      <button
                        type="button"
                        disabled={isThisPromotionPending}
                        onClick={() =>
                          handleStatusChange(
                            promotion.id,
                            "paused",
                            promotion.updatedAt,
                          )
                        }
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                      >
                        <Pause className="size-4" aria-hidden="true" />
                        {isThisPromotionPending ? "Pausando..." : "Pausar"}
                      </button>
                    )}

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId(openMenuId === promotion.id ? null : promotion.id)}
                        aria-label={`Más acciones para ${promotion.title}`}
                        aria-expanded={openMenuId === promotion.id}
                        aria-haspopup="menu"
                        className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-white text-muted-foreground transition hover:bg-background hover:text-foreground"
                      >
                        <MoreHorizontal className="size-5" aria-hidden="true" />
                      </button>

                      {openMenuId === promotion.id && (
                        <div
                          role="menu"
                          className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-border bg-white p-1.5 shadow-lg"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setDeleteTarget(promotion);
                            }}
                            role="menuitem"
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                            Eliminar promoción
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-promotion-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isPending) {
              setDeleteTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <span className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <Trash2 className="size-5" aria-hidden="true" />
            </span>
            <h3 id="delete-promotion-title" className="mt-4 text-xl font-bold text-foreground">
              Eliminar promoción
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Vas a eliminar <strong className="text-foreground">“{deleteTarget.title}”</strong>. Esta acción no se puede deshacer.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-background disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={confirmDelete}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {isPending ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}