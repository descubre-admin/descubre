"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  CalendarDays,
  Megaphone,
  Pause,
  Pencil,
  Play,
  Plus,
  Star,
  Trash2,
} from "lucide-react";

import {
  deletePromotionAction,
  setPromotionStatusAction,
} from "@/actions/promotionActions";
import { formatCurrency } from "@/utils/formatCurrency";

import type {
  Promotion,
  PromotionStatus,
} from "@/types/promotion";

type PromotionListProps = {
  establishmentId: string;
  promotions: Promotion[];
};

type PromotionStatusConfig = {
  label: string;
  className: string;
};

const promotionStatusConfig: Record<
  PromotionStatus,
  PromotionStatusConfig
> = {
  draft: {
    label: "Borrador",
    className:
      "border-slate-200 bg-slate-100 text-slate-700",
  },
  scheduled: {
    label: "Programada",
    className:
      "border-blue-200 bg-blue-50 text-blue-700",
  },
  active: {
    label: "Activa",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  paused: {
    label: "Pausada",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },
  expired: {
    label: "Vencida",
    className:
      "border-red-200 bg-red-50 text-red-700",
  },
};

function formatPromotionDate(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getPromotionPeriod(
  promotion: Promotion,
): string | null {
  const startsAt = formatPromotionDate(
    promotion.startsAt,
  );

  const endsAt = formatPromotionDate(
    promotion.endsAt,
  );

  if (startsAt && endsAt) {
    return `${startsAt} al ${endsAt}`;
  }

  if (startsAt) {
    return `Desde el ${startsAt}`;
  }

  if (endsAt) {
    return `Hasta el ${endsAt}`;
  }

  return null;
}

export function PromotionList({
  establishmentId,
  promotions,
}: PromotionListProps) {
  const router = useRouter();

  const [pendingPromotionId, setPendingPromotionId] =
    useState<string | null>(null);

  const [isPending, startTransition] =
    useTransition();

  function handleStatusChange(
    promotionId: string,
    status: PromotionStatus,
  ) {
    setPendingPromotionId(promotionId);

    startTransition(async () => {
      try {
        await setPromotionStatusAction(
          promotionId,
          establishmentId,
          status,
        );

        router.refresh();
      } catch (error) {
        console.error(
          "No se pudo actualizar la promoción:",
          error,
        );

        window.alert(
          "No se pudo actualizar el estado de la promoción.",
        );
      } finally {
        setPendingPromotionId(null);
      }
    });
  }

  function handleDelete(
    promotionId: string,
    promotionTitle: string,
  ) {
    const confirmed = window.confirm(
      `¿Querés eliminar la promoción "${promotionTitle}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmed) {
      return;
    }

    setPendingPromotionId(promotionId);

    startTransition(async () => {
      try {
        await deletePromotionAction(
          promotionId,
          establishmentId,
        );

        router.refresh();
      } catch (error) {
        console.error(
          "No se pudo eliminar la promoción:",
          error,
        );

        window.alert(
          "No se pudo eliminar la promoción.",
        );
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
            Creá y administrá descuentos, ofertas y
            beneficios para tus visitantes.
          </p>
        </div>

        <Link
          href={`/dashboard/establishments/${establishmentId}/promotions/new`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0D2B45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173C59] sm:w-auto"
        >
          <Plus
            className="size-4"
            aria-hidden="true"
          />

          Nueva promoción
        </Link>
      </div>

      {promotions.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-background/50 px-5 py-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Megaphone
              className="size-6"
              aria-hidden="true"
            />
          </span>

          <h3 className="mt-4 text-base font-bold text-foreground">
            Todavía no hay promociones
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Creá la primera promoción para ofrecer un
            descuento, beneficio o precio especial.
          </p>

          <Link
            href={`/dashboard/establishments/${establishmentId}/promotions/new`}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-background"
          >
            <Plus
              className="size-4"
              aria-hidden="true"
            />

            Crear primera promoción
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {promotions.map((promotion) => {
            const status =
              promotionStatusConfig[
                promotion.status
              ];

            const period =
              getPromotionPeriod(promotion);

            const isThisPromotionPending =
              isPending &&
              pendingPromotionId === promotion.id;

            const canActivate =
              promotion.status === "draft" ||
              promotion.status === "paused" ||
              promotion.status === "scheduled";

            const canPause =
              promotion.status === "active";

            return (
              <article
                key={promotion.id}
                className="rounded-2xl border border-border bg-background/30 p-4 transition hover:border-primary/25 sm:p-5"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>

                      {promotion.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-yellow-200 bg-yellow-50 px-2.5 py-1 text-xs font-semibold text-yellow-700">
                          <Star
                            className="size-3.5"
                            aria-hidden="true"
                          />

                          Destacada
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-foreground">
                      {promotion.title}
                    </h3>

                    {promotion.shortDescription && (
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {
                          promotion.shortDescription
                        }
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                      {promotion.promotionalPrice !==
                        null &&
                        promotion.promotionalPrice !==
                          undefined && (
                          <span className="font-bold text-foreground">
                            {formatCurrency(
                              promotion.promotionalPrice,
                              promotion.currencyCode,
                            )}
                          </span>
                        )}

                      {period && (
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays
                            className="size-4"
                            aria-hidden="true"
                          />

                          {period}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:max-w-sm lg:justify-end">
                    <Link
                      href={`/dashboard/establishments/${establishmentId}/promotions/${promotion.id}/edit`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-background"
                    >
                      <Pencil
                        className="size-4"
                        aria-hidden="true"
                      />

                      Editar
                    </Link>

                    {canActivate && (
                      <button
                        type="button"
                        disabled={
                          isThisPromotionPending
                        }
                        onClick={() =>
                          handleStatusChange(
                            promotion.id,
                            "active",
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Play
                          className="size-4"
                          aria-hidden="true"
                        />

                        {isThisPromotionPending
                          ? "Actualizando..."
                          : "Activar"}
                      </button>
                    )}

                    {canPause && (
                      <button
                        type="button"
                        disabled={
                          isThisPromotionPending
                        }
                        onClick={() =>
                          handleStatusChange(
                            promotion.id,
                            "paused",
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Pause
                          className="size-4"
                          aria-hidden="true"
                        />

                        {isThisPromotionPending
                          ? "Actualizando..."
                          : "Pausar"}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={
                        isThisPromotionPending
                      }
                      onClick={() =>
                        handleDelete(
                          promotion.id,
                          promotion.title,
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2
                        className="size-4"
                        aria-hidden="true"
                      />

                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}