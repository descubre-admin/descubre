"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";

import type { PublicEstablishmentImage } from "@/repositories/publicEstablishmentRepository";

export function UnitImageCarousel({ images, unitName }: { images: PublicEstablishmentImage[]; unitName: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function go(index: number) {
    const next = Math.max(0, Math.min(images.length - 1, index));
    const node = scroller.current;
    if (!node) return;
    node.scrollTo({ left: node.clientWidth * next, behavior: "smooth" });
    setActive(next);
  }

  function onScroll() {
    const node = scroller.current;
    if (!node || node.clientWidth === 0) return;
    setActive(Math.max(0, Math.min(images.length - 1, Math.round(node.scrollLeft / node.clientWidth))));
  }

  if (!images.length) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-secondary via-background to-muted text-sm font-semibold text-muted-foreground sm:min-h-[245px] sm:aspect-auto">
        Sin fotos
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <div ref={scroller} onScroll={onScroll} className="flex h-full snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {images.map((image, index) => (
          <div key={image.id} className="relative aspect-[16/10] min-w-full snap-center sm:aspect-auto sm:min-h-[245px]">
            <Image src={image.publicUrl} alt={image.altText ?? `${unitName} - foto ${index + 1}`} fill sizes="(max-width: 640px) 100vw, 360px" className="object-cover" />
          </div>
        ))}
      </div>

      {images.length > 1 ? (
        <>
          <button type="button" aria-label="Foto anterior" onClick={() => go(active - 1)} disabled={active === 0} className="absolute left-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-foreground shadow-md transition hover:scale-105 disabled:opacity-35 sm:flex">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" aria-label="Foto siguiente" onClick={() => go(active + 1)} disabled={active === images.length - 1} className="absolute right-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-foreground shadow-md transition hover:scale-105 disabled:opacity-35 sm:flex">
            <ChevronRight className="size-5" />
          </button>
          <span className="absolute bottom-3 right-3 z-20 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {active + 1}/{images.length}
          </span>
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5 sm:hidden">
            {images.map((image, index) => (
              <span key={image.id} className={`size-1.5 rounded-full ${index === active ? "bg-white" : "bg-white/50"}`} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
