"use client";

import { Car, LayoutGrid, Map, Users, Waves } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";
import { ComplexAccommodationCard } from "@/components/accommodation/ComplexAccommodationCard";
import {
  AccommodationFilters,
  initialAccommodationFilters,
} from "@/components/accommodation/AccommodationFilters";
import { AccommodationMap } from "@/components/maps/AccommodationMap";
import type { AccommodationListing } from "@/types/accommodationListing";

type AccommodationView = "list" | "map";

const quickFilters = [
  { id: "nearBeach", label: "Cerca de la playa", icon: Waves },
  { id: "largeGroup", label: "Para 6 o más", icon: Users },
  { id: "garage", label: "Con cochera", icon: Car },
] as const;

type QuickFilter = (typeof quickFilters)[number]["id"];

const initialQuickFilters: Record<QuickFilter, boolean> = {
  nearBeach: false,
  largeGroup: false,
  garage: false,
};

const nearBeachLimitMeters = 1000;

function matchesQuickFilters(
  accommodation: AccommodationListing,
  selected: typeof initialQuickFilters,
): boolean {
  const distance = accommodation.distanceToBeach;
  return (
    (!selected.nearBeach || (distance != null && distance <= nearBeachLimitMeters)) &&
    (!selected.largeGroup || accommodation.capacity >= 6) &&
    (!selected.garage || accommodation.hasGarage)
  );
}

function hasDateConflict(
  accommodation: AccommodationListing,
  checkIn: string,
  checkOut: string,
): boolean {
  if (!checkIn && !checkOut) {
    return false;
  }

  const requestedStart = checkIn || checkOut;
  const requestedEnd = checkOut || checkIn;

  if (!requestedStart || !requestedEnd) {
    return false;
  }

  return (accommodation.blockedPeriods ?? []).some(
    (period) =>
      requestedStart <= period.endDate &&
      requestedEnd >= period.startDate,
  );
}

type AccommodationExplorerProps = {
  accommodations: AccommodationListing[];
  initialView?: AccommodationView;
  initialSearch?: string;
  requestBanner?: ReactNode;
};

export function AccommodationExplorer({
  accommodations,
  initialView = "list",
  initialSearch = "",
  requestBanner,
}: AccommodationExplorerProps) {
  const normalizedInitialSearch = initialSearch.trim();
  const [query, setQuery] = useState(normalizedInitialSearch);
  const [filters, setFilters] = useState(initialAccommodationFilters);
  const [appliedQuery, setAppliedQuery] = useState(normalizedInitialSearch);
  const [appliedFilters, setAppliedFilters] = useState(
    initialAccommodationFilters,
  );
  const [selectedQuickFilters, setSelectedQuickFilters] = useState(initialQuickFilters);
  const [view, setView] = useState<AccommodationView>(initialView);

  const filteredAccommodations = useMemo(() => {
    const normalizedQuery = appliedQuery.trim().toLocaleLowerCase("es");

    return accommodations.filter((accommodation) => {
      if (!matchesQuickFilters(accommodation, selectedQuickFilters)) return false;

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
        hasDateConflict(
          accommodation,
          appliedFilters.checkIn,
          appliedFilters.checkOut,
        )
      ) {
        return false;
      }

      const requestedGuests = appliedFilters.adults + appliedFilters.children;

      if (requestedGuests > 0 && accommodation.capacity < requestedGuests) {
        return false;
      }

      if (
        appliedFilters.minimumBedrooms > 0 &&
        accommodation.bedrooms < appliedFilters.minimumBedrooms
      ) {
        return false;
      }

      if (appliedFilters.minimumPrice || appliedFilters.maximumPrice) {
        if (accommodation.pricePerNight === null) {
          return false;
        }

        if (appliedFilters.minimumPrice) {
          const minimumPrice = Number(appliedFilters.minimumPrice);
          if (Number.isFinite(minimumPrice) && accommodation.pricePerNight < minimumPrice) {
            return false;
          }
        }

        if (appliedFilters.maximumPrice) {
          const maximumPrice = Number(appliedFilters.maximumPrice);
          if (Number.isFinite(maximumPrice) && accommodation.pricePerNight > maximumPrice) {
            return false;
          }
        }
      }

      if (appliedFilters.hasGarage && !accommodation.hasGarage) {
        return false;
      }

      if ((appliedFilters.allowsPets || appliedFilters.pets > 0) && !accommodation.allowsPets) {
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
  }, [accommodations, appliedFilters, appliedQuery, selectedQuickFilters]);

  const previewResultCount = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");

    return accommodations.filter((accommodation) => {
      if (!matchesQuickFilters(accommodation, selectedQuickFilters)) return false;

      const searchableText = [accommodation.name, accommodation.description ?? ""]
        .join(" ")
        .toLocaleLowerCase("es");

      if (normalizedQuery && !searchableText.includes(normalizedQuery)) return false;

      if (
        hasDateConflict(
          accommodation,
          filters.checkIn,
          filters.checkOut,
        )
      ) {
        return false;
      }

      const requestedGuests = filters.adults + filters.children;
      if (requestedGuests > 0 && accommodation.capacity < requestedGuests) return false;
      if (filters.minimumBedrooms > 0 && accommodation.bedrooms < filters.minimumBedrooms) return false;

      if (filters.minimumPrice || filters.maximumPrice) {
        if (accommodation.pricePerNight === null) return false;
        if (filters.minimumPrice) {
          const minimumPrice = Number(filters.minimumPrice);
          if (Number.isFinite(minimumPrice) && accommodation.pricePerNight < minimumPrice) return false;
        }
        if (filters.maximumPrice) {
          const maximumPrice = Number(filters.maximumPrice);
          if (Number.isFinite(maximumPrice) && accommodation.pricePerNight > maximumPrice) return false;
        }
      }

      if (filters.hasGarage && !accommodation.hasGarage) return false;
      if ((filters.allowsPets || filters.pets > 0) && !accommodation.allowsPets) return false;

      if (filters.amenitySlugs.length > 0) {
        const accommodationAmenitySlugs = new Set(accommodation.amenities.map((amenity) => amenity.slug));
        if (!filters.amenitySlugs.every((slug) => accommodationAmenitySlugs.has(slug))) return false;
      }

      return true;
    }).length;
  }, [accommodations, filters, query, selectedQuickFilters]);

  const activeFilterCount = [
    filters.checkIn !== "" || filters.checkOut !== "",
    filters.adults > 0 || filters.children > 0 || filters.babies > 0 || filters.pets > 0,
    filters.minimumBedrooms > 0,
    filters.minimumPrice !== "" || filters.maximumPrice !== "",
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
    setSelectedQuickFilters(initialQuickFilters);
  }

  return (
    <>
      <div className="lg:static lg:mt-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
        <div className="mx-auto max-w-7xl lg:px-8">
          <AccommodationFilters
            values={filters}
            query={query}
            activeFilterCount={activeFilterCount}
            previewResultCount={previewResultCount}
            onQueryChange={setQuery}
            onChange={setFilters}
            onClear={clearFilters}
            onSearch={applyFilters}
          />
        </div>
      </div>

      {requestBanner && (
        <div className="mx-auto mt-4 max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <div role="group" aria-label="Filtros rápidos" className="flex flex-wrap gap-2">
            {quickFilters.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={selectedQuickFilters[id]}
                title={id === "nearBeach" ? "Hasta 1 km de la playa" : undefined}
                onClick={() =>
                  setSelectedQuickFilters((current) => ({ ...current, [id]: !current[id] }))
                }
                className="group inline-flex min-h-10 items-center gap-2 rounded-xl border border-primary/35 bg-card px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                <Icon aria-hidden className="size-4 text-primary group-aria-pressed:text-current" />
                {label}
              </button>
            ))}
          </div>
          {requestBanner}
        </div>
      )}

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-foreground">
              {filteredAccommodations.length === 1
                ? "1 alojamiento encontrado"
                : `${filteredAccommodations.length} alojamientos encontrados`}
            </p>
          </div>

          <div
            className="hidden rounded-xl border border-border bg-white p-1 shadow-sm md:inline-flex"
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
              {filteredAccommodations.map((accommodation) =>
                (accommodation.unitCount ?? 0) > 0 ? (
                  <ComplexAccommodationCard
                    key={accommodation.id}
                    accommodation={accommodation}
                  />
                ) : (
                  <AccommodationCard
                    key={accommodation.id}
                    accommodation={accommodation}
                  />
                ),
              )}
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
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-muted focus:outline-none focus:ring-4 focus:ring-primary/15"
          >
            Limpiar búsqueda y filtros
          </button>
        </section>
      )}

      {filteredAccommodations.length > 0 ? (
        <button
          type="button"
          onClick={() => setView((currentView) => (currentView === "list" ? "map" : "list"))}
          aria-label={view === "list" ? "Ver alojamientos en el mapa" : "Volver a la lista de alojamientos"}
          className="fixed bottom-[96px] right-4 z-40 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-[0_10px_30px_rgba(13,43,69,0.28)] transition active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-primary/20 md:hidden"
        >
          {view === "list" ? (
            <>
              <Map className="size-4" aria-hidden />
              Ver mapa
            </>
          ) : (
            <>
              <LayoutGrid className="size-4" aria-hidden />
              Ver lista
            </>
          )}
        </button>
      ) : null}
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
