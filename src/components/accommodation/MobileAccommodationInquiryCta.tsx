"use client";

import { useEffect, useState } from "react";

type MobileAccommodationInquiryCtaProps = {
  formattedPrice: string | null;
  availabilityLabel: string;
  actionLabel: string;
};

export function MobileAccommodationInquiryCta({
  formattedPrice,
  availabilityLabel,
  actionLabel,
}: MobileAccommodationInquiryCtaProps) {
  const [shouldHide, setShouldHide] = useState(false);

  useEffect(() => {
    const availability = document.getElementById("availability");
    const footer = document.getElementById("site-footer");

    let availabilityVisible = false;
    let footerVisible = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === availability) {
            availabilityVisible = entry.isIntersecting;
          }

          if (entry.target === footer) {
            footerVisible = entry.isIntersecting;
          }
        }

        setShouldHide(availabilityVisible || footerVisible);
      },
      { threshold: 0.08 },
    );

    if (availability) observer.observe(availability);
    if (footer) observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden={shouldHide}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(13,43,69,0.10)] backdrop-blur transition duration-200 lg:hidden ${
        shouldHide
          ? "pointer-events-none translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="min-w-0">
          {formattedPrice ? (
            <p className="truncate text-lg font-black text-primary">
              {formattedPrice}
              <span className="ml-1 text-xs font-medium text-muted-foreground">
                / noche
              </span>
            </p>
          ) : (
            <p className="text-sm font-bold text-foreground">
              Precio a consultar
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            {availabilityLabel}
          </p>
        </div>

        <a
          href="#availability"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-primary px-6 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {actionLabel}
        </a>
      </div>
    </div>
  );
}
