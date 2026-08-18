"use client";

import {
  Search,
  X,
} from "lucide-react";

type AccommodationSearchHeroProps = {
  query: string;
  resultCount: number;
  totalCount: number;
  onQueryChange: (
    query: string,
  ) => void;
  onClear: () => void;
};

export function AccommodationSearchHero({
  query,
  resultCount,
  totalCount,
  onQueryChange,
  onClear,
}: AccommodationSearchHeroProps) {
  const resultLabel =
    resultCount === 1
      ? "1 alojamiento encontrado"
      : `${resultCount} alojamientos encontrados`;

  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
          Descubre Reta
        </p>

        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Encontrá tu próximo alojamiento
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Compará alojamientos en Reta y consultá
          directamente con cada propietario, sin
          intermediarios.
        </p>

        <div className="mt-8 max-w-3xl">
          <label
            htmlFor="accommodation-search"
            className="sr-only"
          >
            Buscar alojamiento por nombre
          </label>

          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            />

            <input
              id="accommodation-search"
              type="search"
              value={query}
              onChange={(event) =>
                onQueryChange(
                  event.target.value,
                )
              }
              placeholder="Buscar por nombre..."
              autoComplete="off"
              className="min-h-14 w-full rounded-2xl border border-border bg-background py-3 pl-12 pr-12 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
            />

            {query && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground focus:outline-none focus:ring-4 focus:ring-primary/15"
              >
                <X
                  aria-hidden="true"
                  className="size-4"
                />
              </button>
            )}
          </div>

          <div
            aria-live="polite"
            className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
          >
            <p className="font-semibold text-foreground">
              {resultLabel}
            </p>

            {query && (
              <p className="text-muted-foreground">
                de {totalCount} publicados
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          <HowItWorksItem
            number="1"
            text="Elegí un alojamiento"
          />

          <HowItWorksItem
            number="2"
            text="Revisá fotos y disponibilidad"
          />

          <HowItWorksItem
            number="3"
            text="Consultá por WhatsApp"
          />
        </div>
      </div>
    </section>
  );
}

type HowItWorksItemProps = {
  number: string;
  text: string;
};

function HowItWorksItem({
  number,
  text,
}: HowItWorksItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
        {number}
      </span>

      <p className="text-sm font-semibold text-foreground/80">
        {text}
      </p>
    </div>
  );
}