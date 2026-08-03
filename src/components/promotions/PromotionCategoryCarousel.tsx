"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRef } from "react";

import { PublicPromotionCard } from "@/components/promotions/PublicPromotionCard";
import type { PublicPromotionListing } from "@/types/promotion";

type PromotionCategoryCarouselProps = {
  title: string;
  description: string;
  promotions: PublicPromotionListing[];
};

export function PromotionCategoryCarousel({
  title,
  description,
  promotions,
}: PromotionCategoryCarouselProps) {
  const carouselRef =
    useRef<HTMLDivElement>(null);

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

  if (promotions.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>

        <p className="shrink-0 text-sm font-semibold text-muted-foreground">
          {promotions.length === 1
            ? "1 promoción"
            : `${promotions.length} promociones`}
        </p>
      </div>

      <div className="relative mt-5">
        <button
          type="button"
          onClick={() =>
            scrollCarousel("left")
          }
          aria-label={`Ver promociones anteriores de ${title}`}
          className="absolute left-0 top-1/2 z-10 hidden size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-white shadow-lg transition hover:scale-105 hover:bg-muted md:flex"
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
                  promotion={promotion}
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
          aria-label={`Ver más promociones de ${title}`}
          className="absolute right-0 top-1/2 z-10 hidden size-11 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-white shadow-lg transition hover:scale-105 hover:bg-muted md:flex"
        >
          <ChevronRight
            className="size-5"
            aria-hidden
          />
        </button>
      </div>
    </section>
  );
}