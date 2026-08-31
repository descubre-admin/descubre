"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";

type GalleryImage = {
  url: string;
  alt: string;
};

export function PortfolioImageCarousel({
  images,
  featured = false,
  priority = false,
}: {
  images: GalleryImage[];
  featured?: boolean;
  priority?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);
  const safeImages = images.filter((image) => Boolean(image.url));
  const current = safeImages[index] ?? null;
  const hasMultiple = safeImages.length > 1;

  function previous(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIndex((currentIndex) =>
      currentIndex <= 0 ? safeImages.length - 1 : currentIndex - 1,
    );
  }

  function next(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIndex((currentIndex) =>
      currentIndex >= safeImages.length - 1 ? 0 : currentIndex + 1,
    );
  }

  function showPreviousImage() {
    if (!hasMultiple) return;
    setIndex((currentIndex) =>
      currentIndex <= 0 ? safeImages.length - 1 : currentIndex - 1,
    );
  }

  function showNextImage() {
    if (!hasMultiple) return;
    setIndex((currentIndex) =>
      currentIndex >= safeImages.length - 1 ? 0 : currentIndex + 1,
    );
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  }

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const currentX = event.touches[0]?.clientX ?? touchStartX.current;
    touchDeltaX.current = currentX - touchStartX.current;
  }

  function handleTouchEnd() {
    const swipeThreshold = 45;

    if (touchDeltaX.current <= -swipeThreshold) {
      showNextImage();
    } else if (touchDeltaX.current >= swipeThreshold) {
      showPreviousImage();
    }

    touchStartX.current = null;
    touchDeltaX.current = 0;
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={[
        "relative size-full touch-pan-y select-none overflow-hidden bg-muted",
        featured
          ? "min-h-[250px] xs:min-h-[280px] sm:min-h-[350px] lg:min-h-[390px]"
          : "aspect-[16/9]",
      ].join(" ")}
    >
      {current ? (
        <img
          src={current.url}
          alt={current.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="flex size-full min-h-56 items-center justify-center">
          <ImageIcon className="size-8 text-muted-foreground" />
        </div>
      )}

      {hasMultiple ? (
        <>
          <button
            type="button"
            aria-label="Imagen anterior"
            onClick={previous}
            className="absolute left-2.5 top-1/2 z-10 flex size-9 -translate-y-1/2 sm:left-3 sm:size-10 items-center justify-center rounded-full bg-black/45 text-white shadow-md backdrop-blur transition hover:bg-black/60"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Imagen siguiente"
            onClick={next}
            className="absolute right-2.5 top-1/2 z-10 flex size-9 -translate-y-1/2 sm:right-3 sm:size-10 items-center justify-center rounded-full bg-black/45 text-white shadow-md backdrop-blur transition hover:bg-black/60"
          >
            <ChevronRight className="size-5" />
          </button>

          <div className="absolute bottom-3 right-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {index + 1} / {safeImages.length}
          </div>

          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {safeImages.slice(0, 7).map((_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                aria-label={`Ver imagen ${dotIndex + 1}`}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setIndex(dotIndex);
                }}
                className={[
                  "size-1.5 rounded-full transition",
                  dotIndex === index ? "bg-white" : "bg-white/45",
                ].join(" ")}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
