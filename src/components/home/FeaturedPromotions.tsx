"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
} from "lucide-react";

import { MobileFeaturedPromotionCard } from "@/components/home/MobileFeaturedPromotionCard";
import { PublicPromotionCard } from "@/components/promotions/PublicPromotionCard";
import type { PublicPromotionListing } from "@/types/promotion";

type FeaturedPromotionsProps = {
  promotions: PublicPromotionListing[];
  citySlug: string;
  localityName?: string;
};

export function FeaturedPromotions({
  promotions,
  citySlug,
  localityName = "Balneario Reta",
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
    <section className="border-t border-border/60 bg-background py-8 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="hidden size-14 items-center justify-center rounded-2xl bg-secondary text-primary sm:inline-flex">
              <Gift
                className="size-7"
                aria-hidden
              />
            </span>

            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary sm:mt-6 sm:text-sm">
              PROMOCIONES
            </p>

            <h2 className="mt-2 text-2xl font-black leading-tight tracking-tight text-foreground sm:mt-3 sm:text-4xl">
              Aprovechá las mejores
              ofertas de hoy
            </h2>

            <p className="mt-2 hidden text-base leading-8 text-muted-foreground sm:block sm:mt-5">
              Descuentos, beneficios y
              promociones publicadas por
              alojamientos, negocios y servicios de
              {localityName}.
            </p>
          </div>

          <Link
            href={`/${citySlug}/promotions`}
            className="inline-flex min-h-10 w-fit items-center justify-center gap-1.5 text-sm font-bold text-primary transition hover:underline sm:min-h-12 sm:gap-2 sm:rounded-xl sm:border sm:border-border sm:bg-background sm:px-5 sm:text-foreground sm:hover:bg-muted sm:hover:no-underline"
          >
            Ver todas

            <ArrowRight
              className="size-4"
              aria-hidden
            />
          </Link>
        </div>

        <div className="relative mt-5 sm:mt-10">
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
                  className="w-[88vw] max-w-[360px] shrink-0 snap-start sm:w-[300px] sm:max-w-none md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
                >
                  <div className="h-full sm:hidden">
                    <MobileFeaturedPromotionCard promotion={promotion} />
                  </div>

                  <div className="hidden h-full sm:block">
                    <PublicPromotionCard
                      promotion={promotion}
                    />
                  </div>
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
