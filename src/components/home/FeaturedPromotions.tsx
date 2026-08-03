import Link from "next/link";
import {
  ArrowRight,
  Gift,
} from "lucide-react";

import { PublicPromotionCard } from "@/components/promotions/PublicPromotionCard";
import type { PublicPromotionListing } from "@/types/promotion";

type FeaturedPromotionsProps = {
  promotions: PublicPromotionListing[];
  citySlug: string;
};

export function FeaturedPromotions({
  promotions,
  citySlug,
}: FeaturedPromotionsProps) {
  if (promotions.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border/60 bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Gift
                className="size-7"
                aria-hidden
              />
            </span>

            <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-primary">
              PROMOCIONES
            </p>

            <h2 className="mt-3 text-4xl font-black tracking-tight text-foreground">
              Aprovechá las mejores
              ofertas de hoy
            </h2>

            <p className="mt-5 text-base leading-8 text-muted-foreground">
              Descuentos, beneficios y
              promociones exclusivas de
              los comercios de
              Balneario Reta.
            </p>
          </div>

          <Link
            href={`/${citySlug}/promotions`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-bold text-foreground transition hover:bg-muted"
          >
            Ver todas

            <ArrowRight
              className="size-4"
              aria-hidden
            />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {promotions.map(
            (promotion) => (
              <PublicPromotionCard
                key={promotion.id}
                promotion={
                  promotion
                }
              />
            ),
          )}
        </div>
      </div>
    </section>
  );
}