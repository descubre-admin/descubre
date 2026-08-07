"use client";

import Link from "next/link";
import { Map } from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";
import {
  AccommodationFilters,
  initialAccommodationFilters,
} from "@/components/accommodation/AccommodationFilters";
import type { AccommodationListing } from "@/types/accommodationListing";

type AccommodationExplorerProps = {
  accommodations: AccommodationListing[];
};

export function AccommodationExplorer({
  accommodations,
}: AccommodationExplorerProps) {
  const [query, setQuery] =
    useState("");

  const [filters, setFilters] =
    useState(
      initialAccommodationFilters,
    );

  const filteredAccommodations =
    useMemo(() => {
      const normalizedQuery =
        query
          .trim()
          .toLocaleLowerCase("es");

      return accommodations.filter(
        (accommodation) => {
          const searchableText = [
            accommodation.name,
            accommodation.description ?? "",
          ]
            .join(" ")
            .toLocaleLowerCase("es");

          if (
            normalizedQuery &&
            !searchableText.includes(
              normalizedQuery,
            )
          ) {
            return false;
          }

          if (
            filters.minimumGuests > 0 &&
            accommodation.capacity <
              filters.minimumGuests
          ) {
            return false;
          }

          if (
            filters.minimumBedrooms > 0 &&
            accommodation.bedrooms <
              filters.minimumBedrooms
          ) {
            return false;
          }

          if (filters.maximumPrice) {
            const maximumPrice =
              Number(
                filters.maximumPrice,
              );

            if (
              accommodation.pricePerNight ===
              null
            ) {
              return false;
            }

            if (
              Number.isFinite(
                maximumPrice,
              ) &&
              accommodation.pricePerNight >
                maximumPrice
            ) {
              return false;
            }
          }

          if (
            filters.hasGarage &&
            !accommodation.hasGarage
          ) {
            return false;
          }

          if (
            filters.allowsPets &&
            !accommodation.allowsPets
          ) {
            return false;
          }

          if (
            filters.amenitySlugs.length >
            0
          ) {
            const accommodationAmenitySlugs =
              new Set(
                accommodation.amenities.map(
                  (amenity) =>
                    amenity.slug,
                ),
              );

            const hasAllSelectedAmenities =
              filters.amenitySlugs.every(
                (amenitySlug) =>
                  accommodationAmenitySlugs.has(
                    amenitySlug,
                  ),
              );

            if (
              !hasAllSelectedAmenities
            ) {
              return false;
            }
          }

          return true;
        },
      );
    }, [
      accommodations,
      filters,
      query,
    ]);

  const activeFilterCount =
    [
      filters.minimumGuests > 0,
      filters.minimumBedrooms > 0,
      filters.maximumPrice !== "",
      filters.hasGarage,
      filters.allowsPets,
      filters.amenitySlugs.length >
        0,
    ].filter(Boolean).length;

  function clearFilters(): void {
    setFilters(
      initialAccommodationFilters,
    );
  }

  function clearAllFilters(): void {
    setQuery("");
    clearFilters();
  }

  return (
    <>
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex justify-end">
          <Link
            href="/accommodations/map"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-white px-4 text-sm font-semibold text-primary transition hover:bg-primary/5 focus:outline-none focus:ring-4 focus:ring-primary/15"
          >
            <Map className="size-4" aria-hidden />
            Ver en mapa
          </Link>
        </div>

       <AccommodationFilters
        values={filters}
        query={query}
        activeFilterCount={activeFilterCount}
        resultCount={filteredAccommodations.length}
        onQueryChange={setQuery}
        onChange={setFilters}
        onClear={clearFilters}
      />
      </section>

      {filteredAccommodations.length >
      0 ? (
        <section
          id="accommodation-results"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredAccommodations.map(
              (accommodation) => (
                <AccommodationCard
                  key={accommodation.id}
                  accommodation={
                    accommodation
                  }
                />
              ),
            )}
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-foreground">
            No encontramos alojamientos
          </h2>

          <p className="mt-3 text-muted-foreground">
            Probá cambiando la búsqueda
            o quitando alguno de los
            filtros.
          </p>

          <button
            type="button"
            onClick={
              clearAllFilters
            }
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15"
          >
            Limpiar búsqueda y filtros
          </button>
        </section>
      )}
    </>
  );
}