import { CalendarDays, Sparkles, Tag } from "lucide-react";

import { formatCurrency } from "@/utils/formatCurrency";
import type { Promotion } from "@/types/promotion";

type PublicPromotionListProps = {
  promotions: Promotion[];
};

function formatPromotionPeriod(
  promotion: Promotion,
) {
  if (!promotion.startsAt && !promotion.endsAt) {
    return null;
  }

  const formatter = new Intl.DateTimeFormat(
    "es-AR",
    {
      day: "2-digit",
      month: "short",
    },
  );

  const start = promotion.startsAt
    ? formatter.format(
        new Date(promotion.startsAt),
      )
    : null;

  const end = promotion.endsAt
    ? formatter.format(
        new Date(promotion.endsAt),
      )
    : null;

  if (start && end) {
    return `${start} al ${end}`;
  }

  if (start) {
    return `Desde ${start}`;
  }

  return `Hasta ${end}`;
}

export function PublicPromotionList({
  promotions,
}: PublicPromotionListProps) {
  if (promotions.length === 0) {
    return null;
  }

  return (
    <section className="mt-10 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
          <Sparkles className="size-6" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Promociones
          </h2>

          <p className="text-sm text-slate-600">
            Aprovechá las ofertas disponibles.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        {promotions.map((promotion) => (
          <article
            key={promotion.id}
            className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {promotion.isFeatured && (
                    <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                      DESTACADA
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <Tag className="size-3" />
                    Oferta
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold text-slate-900">
                  {promotion.title}
                </h3>

                {promotion.shortDescription && (
                  <p className="mt-2 text-slate-600">
                    {promotion.shortDescription}
                  </p>
                )}
              </div>

              {promotion.promotionalPrice != null && (
                <div className="rounded-2xl bg-emerald-600 px-5 py-3 text-center text-white shadow">
                  <div className="text-xs uppercase opacity-80">
                    Desde
                  </div>

                  <div className="text-2xl font-extrabold">
                    {formatCurrency(
                      promotion.promotionalPrice,
                      promotion.currencyCode,
                    )}
                  </div>
                </div>
              )}
            </div>

            {formatPromotionPeriod(
              promotion,
            ) && (
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <CalendarDays className="size-4" />

                {formatPromotionPeriod(
                  promotion,
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}