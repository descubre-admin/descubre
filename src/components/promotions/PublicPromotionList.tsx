import {
  BadgePercent,
  CalendarDays,
  ChevronDown,
  Info,
  Sparkles,
  Star,
} from "lucide-react";

import type { Promotion } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";

type PublicPromotionListProps = {
  promotions: Promotion[];
};

function formatPromotionPeriod(promotion: Promotion): string | null {
  if (!promotion.startsAt && !promotion.endsAt) return null;

  const formatter = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const start = promotion.startsAt
    ? formatter.format(new Date(promotion.startsAt))
    : null;
  const end = promotion.endsAt
    ? formatter.format(new Date(promotion.endsAt))
    : null;

  if (start && end) return `${start} al ${end}`;
  if (start) return `Desde ${start}`;
  return `Hasta ${end}`;
}

export function PublicPromotionList({ promotions }: PublicPromotionListProps) {
  if (promotions.length === 0) return null;

  return (
    <section
      className="border-b border-border/70 py-8 sm:py-10"
      aria-labelledby="public-promotions-title"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="public-promotions-title"
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Oferta especial
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Beneficios disponibles para este alojamiento.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        {promotions.map((promotion) => {
          const period = formatPromotionPeriod(promotion);
          const hasPrice = promotion.promotionalPrice !== null;
          const hasOriginalPrice = promotion.originalPrice !== null;
          const hasDiscount =
            promotion.discountPercentage !== null &&
            promotion.discountPercentage > 0;

          return (
            <article
              key={promotion.id}
              className="overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-secondary/70 via-white to-white"
            >
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {promotion.isFeatured && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D2B45] px-3 py-1 text-xs font-bold text-white">
                          <Star className="size-3" aria-hidden="true" />
                          Destacada
                        </span>
                      )}

                      {hasDiscount && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                          <BadgePercent className="size-3.5" aria-hidden="true" />
                          {Math.round(promotion.discountPercentage as number)}% OFF
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      {promotion.title}
                    </h3>

                    {promotion.shortDescription && (
                      <p className="mt-2 max-w-2xl whitespace-pre-line text-sm leading-6 text-muted-foreground sm:text-base">
                        {promotion.shortDescription}
                      </p>
                    )}
                  </div>

                  {(hasPrice || hasOriginalPrice) && (
                    <div className="shrink-0 sm:text-right">
                      {hasOriginalPrice && (
                        <p className="text-sm text-muted-foreground line-through">
                          {formatCurrency(
                            promotion.originalPrice as number,
                            promotion.currencyCode,
                          )}
                        </p>
                      )}

                      {hasPrice && (
                        <p className="mt-0.5 text-2xl font-black tracking-tight text-primary sm:text-3xl">
                          {formatCurrency(
                            promotion.promotionalPrice as number,
                            promotion.currencyCode,
                          )}
                        </p>
                      )}

                      {hasPrice && (
                        <p className="mt-1 text-xs font-medium text-muted-foreground">
                          precio promocional
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {(period || promotion.description) && (
                  <div className="mt-5 flex flex-col gap-3 border-t border-primary/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      {period && (
                        <p className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                          {period}
                        </p>
                      )}

                      {promotion.description && (
                        <p className="max-w-2xl whitespace-pre-line text-sm leading-6 text-muted-foreground">
                          {promotion.description}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {promotion.termsAndConditions && (
                  <details className="group mt-4 border-t border-primary/10 pt-4">
                    <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-foreground">
                      <Info className="size-4 text-primary" aria-hidden="true" />
                      Ver condiciones
                      <ChevronDown
                        className="ml-auto size-4 text-muted-foreground transition group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                      {promotion.termsAndConditions}
                    </p>
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
