"use client";

import { LayoutGrid, Map } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";
import {
  AccommodationFilters,
  initialAccommodationFilters,
} from "@/components/accommodation/AccommodationFilters";
import { AccommodationMap } from "@/components/maps/AccommodationMap";
import type { AccommodationListing } from "@/types/accommodationListing";

type AccommodationView = "list" | "map";

type AccommodationExplorerProps = {
  accommodations: AccommodationListing[];
  initialView?: AccommodationView;
  initialSearch?: string;
};

export function AccommodationExplorer({
  accommodations,
  initialView = "list",
  initialSearch = "",
}: AccommodationExplorerProps) {
  const normalizedInitialSearch = initialSearch.trim();
  const [query, setQuery] = useState(normalizedInitialSearch);
  const [filters, setFilters] = useState(initialAccommodationFilters);
  const [appliedQuery, setAppliedQuery] = useState(normalizedInitialSearch);
  const [appliedFilters, setAppliedFilters] = useState(
    initialAccommodationFilters,
  );
  const [view, setView] = useState<AccommodationView>(initialView);

  const filteredAccommodations = useMemo(() => {
    const normalizedQuery = appliedQuery.trim().toLocaleLowerCase("es");

    return accommodations.filter((accommodation) => {
      const searchableText = [
        accommodation.name,
        accommodation.description ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase("es");

      if (normalizedQuery && !searchableText.includes(normalizedQuery)) {
        return false;
      }

      if (
        appliedFilters.minimumGuests > 0 &&
        accommodation.capacity < appliedFilters.minimumGuests
      ) {
        return false;
      }

      if (
        appliedFilters.minimumBedrooms > 0 &&
        accommodation.bedrooms < appliedFilters.minimumBedrooms
      ) {
        return false;
      }

      if (appliedFilters.maximumPrice) {
        const maximumPrice = Number(appliedFilters.maximumPrice);

        if (accommodation.pricePerNight === null) {
          return false;
        }

        if (
          Number.isFinite(maximumPrice) &&
          accommodation.pricePerNight > maximumPrice
        ) {
          return false;
        }
      }

      if (appliedFilters.hasGarage && !accommodation.hasGarage) {
        return false;
      }

      if (appliedFilters.allowsPets && !accommodation.allowsPets) {
        return false;
      }

      if (appliedFilters.amenitySlugs.length > 0) {
        const accommodationAmenitySlugs = new Set(
          accommodation.amenities.map((amenity) => amenity.slug),
        );

        const hasAllSelectedAmenities = appliedFilters.amenitySlugs.every(
          (amenitySlug) => accommodationAmenitySlugs.has(amenitySlug),
        );

        if (!hasAllSelectedAmenities) {
          return false;
        }
      }

      return true;
    });
  }, [accommodations, appliedFilters, appliedQuery]);

  const activeFilterCount = [
    filters.minimumGuests > 0,
    filters.minimumBedrooms > 0,
    filters.maximumPrice !== "",
    filters.hasGarage,
    filters.allowsPets,
    filters.amenitySlugs.length > 0,
  ].filter(Boolean).length;

  function applyFilters(): void {
    setAppliedQuery(query);
    setAppliedFilters(filters);
  }

  function clearFilters(): void {
    setFilters(initialAccommodationFilters);
  }

  function clearAllFilters(): void {
    setQuery("");
    setFilters(initialAccommodationFilters);
    setAppliedQuery("");
    setAppliedFilters(initialAccommodationFilters);
  }

  return (
    <>
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <AccommodationFilters
          values={filters}
          query={query}
          activeFilterCount={activeFilterCount}
          onQueryChange={setQuery}
          onChange={setFilters}
          onClear={clearFilters}
          onSearch={applyFilters}
        />

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-foreground">
              {filteredAccommodations.length === 1
                ? "1 alojamiento encontrado"
                : `${filteredAccommodations.length} alojamientos encontrados`}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Cambiá de vista sin perder tu búsqueda ni los filtros.
            </p>
          </div>

          <div
            className="inline-flex w-full rounded-xl border border-border bg-white p-1 shadow-sm sm:w-auto"
            role="group"
            aria-label="Cambiar vista de alojamientos"
          >
            <ViewButton
              active={view === "list"}
              label="Lista"
              icon={<LayoutGrid className="size-4" aria-hidden />}
              onClick={() => setView("list")}
            />
            <ViewButton
              active={view === "map"}
              label="Mapa"
              icon={<Map className="size-4" aria-hidden />}
              onClick={() => setView("map")}
            />
          </div>
        </div>
      </section>

      {filteredAccommodations.length > 0 ? (
        <section
          id="accommodation-results"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        >
          {view === "list" ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredAccommodations.map((accommodation) => (
                <AccommodationCard
                  key={accommodation.id}
                  accommodation={accommodation}
                />
              ))}
            </div>
          ) : (
            <AccommodationMap accommodations={filteredAccommodations} />
          )}
        </section>
      ) : (
        <section
          id="accommodation-results"
          className="scroll-mt-24 mx-auto max-w-3xl px-4 py-20 text-center sm:px-6"
        >
          <h2 className="text-2xl font-bold text-foreground">
            No encontramos alojamientos
          </h2>

          <p className="mt-3 text-muted-foreground">
            Probá cambiando la búsqueda o quitando alguno de los filtros.
          </p>

          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15"
          >
            Limpiar búsqueda y filtros
          </button>
        </section>
      )}
    </>
  );
}

type ViewButtonProps = {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
};

function ViewButton({ active, label, icon, onClick }: ViewButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition focus:outline-none focus:ring-4 focus:ring-primary/15 sm:flex-none",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-background hover:text-foreground",
      ].join(" ")}
    >
      {icon}
      {label}
    </button>
  );
}
