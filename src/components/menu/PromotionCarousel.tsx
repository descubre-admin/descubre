"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Se desliza con el dedo. Las flechas aparecen solo si hay más promos que las que entran. */
export function PromotionCarousel({ title, children }: { title: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const update = () => setEdges({
      start: element.scrollLeft < 8,
      end: element.scrollLeft + element.clientWidth > element.scrollWidth - 8,
    });
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  function move(direction: 1 | -1) {
    const element = list.current;
    const card = element?.firstElementChild;
    if (!element || !card) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * (card.clientWidth + 12), behavior: reduced ? "auto" : "smooth" });
  }

  const arrow = "flex size-11 items-center justify-center rounded-full border border-border bg-card disabled:opacity-35";
  return <section aria-label={title} className="bg-background py-6">
    <div className="mx-auto max-w-5xl">
      <div className="flex min-h-11 items-center justify-between gap-3 px-4">
        <h2 className="text-2xl font-black">{title}</h2>
        {!(edges.start && edges.end) && <div className="flex gap-2">
          <button type="button" aria-label="Promos anteriores" disabled={edges.start} onClick={() => move(-1)} className={arrow}><ChevronLeft className="size-5" aria-hidden="true" /></button>
          <button type="button" aria-label="Más promos" disabled={edges.end} onClick={() => move(1)} className={arrow}><ChevronRight className="size-5" aria-hidden="true" /></button>
        </div>}
      </div>
      <ul ref={list} className="mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</ul>
    </div>
  </section>;
}
