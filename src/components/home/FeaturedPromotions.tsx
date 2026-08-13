"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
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
  const carouselRef =
    useRef<HTMLDivElement>(null);

  if (promotions.length === 0) {
    return null;
  }

  function scrollCarousel(
    direction: "left" | "right",
  ): void {
    const carousel =
      carouselRef.current;

    if (!carousel) {
      return;
    }

    const firstCard =
      carousel.firstElementChild as
        | HTMLElement
        | null;

    const cardWidth =
      firstCard?.offsetWidth ?? 280;

    const gap = 16;

    carousel.scrollBy({
      left:
        direction === "right"
          ? cardWidth + gap
          : -(cardWidth + gap),
      behavior: "smooth",
    });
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
              promociones publicadas por
              alojamientos, negocios y servicios de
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

        <div className="relative mt-10">
          <button
            type="button"
            onClick={() =>
              scrollCarousel("left")
            }
            aria-label="Ver promociones anteriores"
            className="absolute left-0 top-1/2 z-10 hidden size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background shadow-lg transition hover:scale-105 hover:bg-muted md:flex"
          >
            <ChevronLeft
              className="size-5"
              aria-hidden
            />
          </button>

          <div
            ref={carouselRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {promotions.map(
              (promotion) => (
                <div
                  key={promotion.id}
                  className="w-[82vw] shrink-0 snap-start sm:w-[300px] md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
                >
                  <PublicPromotionCard
                    promotion={
                      promotion
                    }
                  />
                </div>
              ),
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              scrollCarousel("right")
            }
            aria-label="Ver más promociones"
            className="absolute right-0 top-1/2 z-10 hidden size-11 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background shadow-lg transition hover:scale-105 hover:bg-muted md:flex"
          >
            <ChevronRight
              className="size-5"
              aria-hidden
            />
          </button>
        </div>
      </div>
    </section>
  );
}