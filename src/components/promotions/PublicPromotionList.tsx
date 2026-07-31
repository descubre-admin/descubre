import {
  BadgePercent,
  CalendarDays,
  CircleCheck,
  Info,
  Sparkles,
  Star,
  Tag,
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

  if (start && end) return `Válida del ${start} al ${end}`;
  if (start) return `Disponible desde el ${start}`;
  return `Disponible hasta el ${end}`;
}

export function PublicPromotionList({ promotions }: PublicPromotionListProps) {
  if (promotions.length === 0) return null;

  return (
    <section
      className="mt-8 rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="public-promotions-title"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="public-promotions-title"
            className="text-xl font-bold text-foreground sm:text-2xl"
          >
            Promociones disponibles
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Revisá el beneficio, su vigencia y las condiciones antes de consultar.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5">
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
              className={`overflow-hidden rounded-2xl border bg-background/40 ${
                promotion.isFeatured
                  ? "border-primary/30 ring-2 ring-primary/10"
                  : "border-border"
              }`}
            >
              {promotion.isFeatured && (
                <div className="flex items-center gap-2 bg-[#0D2B45] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white">
                  <Star className="size-3.5" aria-hidden="true" />
                  Promoción destacada
                </div>
              )}

              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    {!promotion.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                        <Tag className="size-3" aria-hidden="true" />
                        Promoción
                      </span>
                    )}

                    <h3 className="mt-3 break-words text-xl font-bold text-foreground sm:text-2xl">
                      {promotion.title}
                    </h3>

                    {promotion.shortDescription && (
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground sm:text-base">
                        {promotion.shortDescription}
                      </p>
                    )}
                  </div>

                  {(hasPrice || hasDiscount) && (
                    <div className="w-full shrink-0 rounded-2xl bg-[#0D2B45] px-5 py-4 text-white shadow-sm sm:w-auto sm:min-w-52">
                      <p className="text-xs font-medium uppercase tracking-wide text-white/70">
                        Beneficio
                      </p>

                      {hasOriginalPrice && (
                        <p className="mt-2 text-sm text-white/60 line-through">
                          {formatCurrency(
                            promotion.originalPrice as number,
                            promotion.currencyCode,
                          )}
                        </p>
                      )}

                      {hasPrice && (
                        <p className="mt-1 text-2xl font-bold">
                          {formatCurrency(
                            promotion.promotionalPrice as number,
                            promotion.currencyCode,
                          )}
                        </p>
                      )}

                      {hasDiscount && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-white/85">
                          <BadgePercent className="size-4" aria-hidden="true" />
                          Ahorrás {Math.round(promotion.discountPercentage as number)}%
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {promotion.description && (
                  <div className="mt-5 border-t border-border pt-5">
                    <div className="flex items-start gap-3">
                      <CircleCheck
                        className="mt-0.5 size-5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">
                        {promotion.description}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-5 grid gap-3">
                  {period && (
                    <div className="flex items-start gap-2 rounded-xl bg-white px-4 py-3 text-sm text-muted-foreground">
                      <CalendarDays
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{period}</span>
                    </div>
                  )}

                  {promotion.termsAndConditions && (
                    <details className="group rounded-xl border border-border bg-white px-4 py-3">
                      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                        <Info className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        Ver condiciones
                        <span className="ml-auto text-xs text-muted-foreground group-open:hidden">
                          Abrir
                        </span>
                      </summary>
                      <p className="mt-3 whitespace-pre-line border-t border-border pt-3 text-sm leading-6 text-muted-foreground">
                        {promotion.termsAndConditions}
                      </p>
                    </details>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
