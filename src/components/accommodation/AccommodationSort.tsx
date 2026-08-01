"use client";

import {
  ArrowDownUp,
} from "lucide-react";

export type AccommodationSortValue =
  | "recommended"
  | "price-asc"
  | "price-desc"
  | "capacity-desc"
  | "distance-asc";

type AccommodationSortProps = {
  value: AccommodationSortValue;
  resultCount: number;
  onChange: (
    value: AccommodationSortValue,
  ) => void;
};

export function AccommodationSort({
  value,
  resultCount,
  onChange,
}: AccommodationSortProps) {
  const resultLabel =
    resultCount === 1
      ? "1 alojamiento encontrado"
      : `${resultCount} alojamientos encontrados`;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p
        aria-live="polite"
        className="text-sm font-semibold text-foreground"
      >
        {resultLabel}
      </p>

      <div className="flex items-center gap-3">
        <label
          htmlFor="accommodation-sort"
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"
        >
          <ArrowDownUp
            aria-hidden="true"
            className="size-4"
          />

          Ordenar por
        </label>

        <select
          id="accommodation-sort"
          value={value}
          onChange={(event) => {
            onChange(
              event.target
                .value as AccommodationSortValue,
            );
          }}
          className="min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm font-semibold text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
        >
          <option value="recommended">
            Recomendados
          </option>

          <option value="price-asc">
            Menor precio
          </option>

          <option value="price-desc">
            Mayor precio
          </option>

          <option value="capacity-desc">
            Mayor capacidad
          </option>

          <option value="distance-asc">
            Más cerca de la playa
          </option>
        </select>
      </div>
    </section>
  );
}