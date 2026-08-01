"use client";

import {
  useMemo,
  useState,
} from "react";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";
import { ActiveAccommodationFilters } from "@/components/accommodation/ActiveAccommodationFilters";
import {
  AccommodationFilters,
  initialAccommodationFilters,
} from "@/components/accommodation/AccommodationFilters";
import { AccommodationSearchHero } from "@/components/accommodation/AccommodationSearchHero";
import {
  AccommodationSort,
  type AccommodationSortValue,
} from "@/components/accommodation/AccommodationSort";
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

  const [sort, setSort] =
    useState<AccommodationSortValue>(
      "recommended",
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

          return true;
        },
      );
    }, [
      accommodations,
      filters,
      query,
    ]);

  const sortedAccommodations =
    useMemo(() => {
      const items = [
        ...filteredAccommodations,
      ];

      switch (sort) {
        case "price-asc":
          items.sort((a, b) => {
            if (
              a.pricePerNight === null
            ) {
              return 1;
            }

            if (
              b.pricePerNight === null
            ) {
              return -1;
            }

            return (
              a.pricePerNight -
              b.pricePerNight
            );
          });

          break;

        case "price-desc":
          items.sort((a, b) => {
            if (
              a.pricePerNight === null
            ) {
              return 1;
            }

            if (
              b.pricePerNight === null
            ) {
              return -1;
            }

            return (
              b.pricePerNight -
              a.pricePerNight
            );
          });

          break;

        case "capacity-desc":
          items.sort(
            (a, b) =>
              b.capacity -
              a.capacity,
          );

          break;

        case "distance-asc":
          items.sort((a, b) => {
            if (
              a.distanceToBeach === null
            ) {
              return 1;
            }

            if (
              b.distanceToBeach === null
            ) {
              return -1;
            }

            return (
              a.distanceToBeach -
              b.distanceToBeach
            );
          });

          break;

        case "recommended":
        default:
          break;
      }

      return items;
    }, [
      filteredAccommodations,
      sort,
    ]);

  const activeFilterCount =
    [
      filters.minimumGuests > 0,
      filters.minimumBedrooms > 0,
      filters.maximumPrice !== "",
      filters.hasGarage,
      filters.allowsPets,
    ].filter(Boolean).length;

  function clearFilters() {
    setFilters(
      initialAccommodationFilters,
    );
  }

  function clearAllFilters() {
    setQuery("");
    clearFilters();
    setSort("recommended");
  }

  return (
    <>
      <AccommodationSearchHero
        query={query}
        resultCount={
          sortedAccommodations.length
        }
        totalCount={
          accommodations.length
        }
        onQueryChange={setQuery}
        onClear={() => {
          setQuery("");
        }}
      />

      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <AccommodationFilters
          values={filters}
          activeFilterCount={
            activeFilterCount
          }
          onChange={setFilters}
          onClear={clearFilters}
        />
      </section>

      <section className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
        <ActiveAccommodationFilters
          values={filters}
          onChange={setFilters}
          onClear={clearFilters}
        />
      </section>

      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <AccommodationSort
          value={sort}
          resultCount={
            sortedAccommodations.length
          }
          onChange={setSort}
        />
      </section>

      {sortedAccommodations.length >
      0 ? (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {sortedAccommodations.map(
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