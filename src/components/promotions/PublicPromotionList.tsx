import {
  CalendarDays,
  ChevronDown,
  Info,
  Sparkles,
  Star,
} from "lucide-react";

import { PromotionActions } from "@/components/promotions/PromotionActions";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";
import { withSchedule } from "@/lib/promotionSchedule";
import type { Promotion } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";

type PublicPromotionListProps = {
  promotions: Promotion[];
  establishment?: { name: string; whatsapp?: string | null; url: string };
  contextLabel?: "alojamiento" | "negocio" | "servicio";
};

function formatPromotionPeriod(promotion: Promotion): string | null {
  if (!promotion.startsAt && !promotion.endsAt) return null;

  const formatter = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "long",
  });

  const start = promotion.startsAt
    ? formatter.format(new Date(promotion.startsAt))
    : null;
  const end = promotion.endsAt
    ? formatter.format(new Date(promotion.endsAt))
    : null;

  if (start && end) return `Válida del ${start} al ${end}`;
  if (start) return `Válida desde el ${start}`;
  return `Válida hasta el ${end}`;
}

export function PublicPromotionList({
  promotions,
  establishment,
  contextLabel = "alojamiento",
}: PublicPromotionListProps) {
  if (promotions.length === 0) return null;

  const title =
    contextLabel === "negocio"
      ? "Promociones vigentes"
      : contextLabel === "servicio"
        ? "Beneficios disponibles"
        : "Ofertas para tu estadía";

  return (
    <section
      className="border-b border-border/70 py-8 sm:py-10"
      aria-labelledby="public-promotions-title"
    >
      <div className="rounded-3xl border border-emerald-200/80 bg-emerald-50/45 p-4 sm:p-5">
        <div>
          <h2
            id="public-promotions-title"
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Aprovechá estos beneficios disponibles en este {contextLabel}.
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {promotions.map((promotion) => {
            const period = withSchedule(promotion, formatPromotionPeriod(promotion));
            const hasPrice = promotion.promotionalPrice !== null;
            const hasOriginalPrice = promotion.originalPrice !== null;
            const hasDiscount =
              promotion.discountPercentage !== null &&
              promotion.discountPercentage > 0;

            return (
              <article
                key={promotion.id}
                id={`promo-${promotion.id}`}
                className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm shadow-emerald-950/5"
              >
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-emerald-700">
                          <Sparkles className="size-3.5" aria-hidden="true" />
                          Oferta especial
                        </span>

                        {promotion.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-primary">
                            <Star className="size-3" aria-hidden="true" />
                            Destacada
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 text-lg font-black tracking-tight text-foreground sm:text-xl">
                        {promotion.title}
                      </h3>

                      {promotion.shortDescription && (
                        <p className="mt-1 max-w-2xl whitespace-pre-line text-sm leading-6 text-muted-foreground">
                          {promotion.shortDescription}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-start gap-3 sm:justify-end">
                      {(hasPrice || hasOriginalPrice) && (
                        <div className="sm:text-right">
                          <div className="flex flex-wrap items-baseline gap-2 sm:justify-end">
                            {hasOriginalPrice && (
                              <span className="text-sm text-muted-foreground line-through">
                                {formatCurrency(
                                  promotion.originalPrice as number,
                                  promotion.currencyCode,
                                )}
                              </span>
                            )}

                            {hasPrice && (
                              <span className="text-2xl font-black tracking-tight text-emerald-700">
                                {formatCurrency(
                                  promotion.promotionalPrice as number,
                                  promotion.currencyCode,
                                )}
                              </span>
                            )}
                          </div>

                          {hasPrice && (
                            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                              precio promocional
                            </p>
                          )}
                        </div>
                      )}

                      {hasDiscount && (
                        <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
                          -{Math.round(promotion.discountPercentage as number)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {(period || promotion.termsAndConditions || promotion.description) && (
                  <div className="border-t border-emerald-100 bg-emerald-50/25 px-4 py-3 sm:px-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        {period && (
                          <p className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                            <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden="true" />
                            {period}
                          </p>
                        )}

                        {promotion.description && (
                          <p className="mt-1 max-w-2xl whitespace-pre-line text-sm leading-6 text-muted-foreground">
                            {promotion.description}
                          </p>
                        )}
                      </div>

                      {promotion.termsAndConditions && (
                        <details className="group shrink-0">
                          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-primary">
                            <Info className="size-4" aria-hidden="true" />
                            Ver condiciones
                            <ChevronDown
                              className="size-4 transition group-open:rotate-180"
                              aria-hidden="true"
                            />
                          </summary>
                          <p className="mt-3 max-w-xl whitespace-pre-line text-sm leading-6 text-muted-foreground sm:text-right">
                            {promotion.termsAndConditions}
                          </p>
                        </details>
                      )}
                    </div>
                  </div>
                )}
                {establishment && (
                  <PromotionActions
                    title={promotion.title}
                    establishment={establishment.name}
                    phone={establishment.whatsapp ? normalizeWhatsappNumber(establishment.whatsapp) : ""}
                    listingUrl={establishment.url}
                    promotionId={promotion.id}
                    price={promotion.promotionalPrice === null
                      ? null
                      : formatCurrency(promotion.promotionalPrice, promotion.currencyCode)}
                    period={period}
                    description={promotion.description || promotion.shortDescription}
                    terms={promotion.termsAndConditions}
                  />
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
