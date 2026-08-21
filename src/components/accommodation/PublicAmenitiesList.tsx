"use client";

import { Children, type ReactNode, useState } from "react";

type PublicAmenitiesListProps = {
  children: ReactNode;
  total: number;
  initialCount?: number;
};

export function PublicAmenitiesList({
  children,
  total,
  initialCount = 6,
}: PublicAmenitiesListProps) {
  const [expanded, setExpanded] = useState(false);
  const items = Children.toArray(children);
  const hasMore = total > initialCount;
  const visibleItems = expanded ? items : items.slice(0, initialCount);

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
        {visibleItems}
      </div>

      {hasMore ? (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          {expanded
            ? "Ver menos"
            : `Ver todos los amenities (${total})`}
        </button>
      ) : null}
    </>
  );
}
