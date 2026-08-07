"use client";

import type { ReactNode } from "react";
import {
  BedDouble,
  Car,
  ChevronDown,
  PawPrint,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Users,
  X,
} from "lucide-react";

import { ActiveAccommodationFilters } from "@/components/accommodation/ActiveAccommodationFilters";

export type AccommodationFilterValues = {
  minimumGuests: number;
  minimumBedrooms: number;
  maximumPrice: string;
  hasGarage: boolean;
  allowsPets: boolean;
  amenitySlugs: string[];
};

type AccommodationFiltersProps = {
  values: AccommodationFilterValues;
  query: string;
  activeFilterCount: number;
  onQueryChange: (query: string) => void;
  onChange: (
    values: AccommodationFilterValues,
  ) => void;
  onClear: () => void;
  onSearch: () => void;
};

export const initialAccommodationFilters: AccommodationFilterValues = {
  minimumGuests: 0,
  minimumBedrooms: 0,
  maximumPrice: "",
  hasGarage: false,
  allowsPets: false,
  amenitySlugs: [],
};

const AVAILABLE_AMENITIES = [
  { name: "WiFi", slug: "wifi" },
  {
    name: "Aire acondicionado",
    slug: "aire-acondicionado",
  },
  { name: "Parrilla", slug: "parrilla" },
  { name: "Pileta", slug: "pileta" },
  { name: "Vista al mar", slug: "vista-al-mar" },
  {
    name: "Cocina equipada",
    slug: "cocina-equipada",
  },
];

export function AccommodationFilters({
  values,
  query,
  activeFilterCount,
  onQueryChange,
  onChange,
  onClear,
  onSearch,
}: AccommodationFiltersProps) {
  function updateFilter<
    Key extends keyof AccommodationFilterValues,
  >(
    key: Key,
    value: AccommodationFilterValues[Key],
  ): void {
    onChange({
      ...values,
      [key]: value,
    });
  }

  function applySearch(): void {
    onSearch();

    requestAnimationFrame(() => {
      document
        .getElementById("accommodation-results")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  }

  return (
    <section
      aria-labelledby="accommodation-filters-title"
      className="overflow-visible rounded-[28px] border border-border/70 bg-white shadow-sm"
    >
      <div className="flex flex-col gap-4 border-b border-border/60 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <SlidersHorizontal
              aria-hidden
              className="size-5"
            />
          </span>

          <div>
            <h2
              id="accommodation-filters-title"
              className="font-extrabold text-foreground"
            >
              Filtrar alojamientos
            </h2>

            <p className="text-sm text-muted-foreground">
              Encontrá la opción ideal para tu estadía.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:items-center">
          <div className="relative w-full sm:min-w-80 lg:w-96">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="search"
              value={query}
              onChange={(event) => {
                onQueryChange(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applySearch();
                }
              }}
              placeholder="Buscar por nombre o descripción"
              aria-label="Buscar alojamientos"
              className="min-h-11 w-full rounded-xl border border-border bg-background pl-10 pr-10 text-sm font-semibold text-foreground outline-none transition placeholder:font-normal placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
            />

            {query !== "" && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange("");
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <X
                  aria-hidden
                  className="size-4"
                />
              </button>
            )}
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold text-primary transition hover:bg-secondary focus:outline-none focus:ring-4 focus:ring-primary/15"
            >
              <X
                aria-hidden
                className="size-4"
              />

              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.15fr_1fr_1fr_1fr_1fr_1.15fr_auto]">
          <PriceFilter
            value={values.maximumPrice}
            onChange={(value) => {
              updateFilter(
                "maximumPrice",
                value,
              );
            }}
          />

          <FilterSelect
            id="minimum-guests"
            label="Huéspedes"
            icon={
              <Users
                aria-hidden
                className="size-4"
              />
            }
            value={values.minimumGuests}
            onChange={(value) => {
              updateFilter(
                "minimumGuests",
                Number(value),
              );
            }}
            options={[
              { value: 0, label: "Cualquier cantidad" },
              { value: 2, label: "2 o más" },
              { value: 4, label: "4 o más" },
              { value: 6, label: "6 o más" },
              { value: 8, label: "8 o más" },
            ]}
          />

          <FilterSelect
            id="minimum-bedrooms"
            label="Dormitorios"
            icon={
              <BedDouble
                aria-hidden
                className="size-4"
              />
            }
            value={values.minimumBedrooms}
            onChange={(value) => {
              updateFilter(
                "minimumBedrooms",
                Number(value),
              );
            }}
            options={[
              { value: 0, label: "Cualquier cantidad" },
              { value: 1, label: "1 o más" },
              { value: 2, label: "2 o más" },
              { value: 3, label: "3 o más" },
              { value: 4, label: "4 o más" },
            ]}
          />

          <ToggleFilter
            label="Con cochera"
            checked={values.hasGarage}
            icon={
              <Car
                aria-hidden
                className="size-4"
              />
            }
            onChange={(checked) => {
              updateFilter(
                "hasGarage",
                checked,
              );
            }}
          />

          <ToggleFilter
            label="Acepta mascotas"
            checked={values.allowsPets}
            icon={
              <PawPrint
                aria-hidden
                className="size-4"
              />
            }
            onChange={(checked) => {
              updateFilter(
                "allowsPets",
                checked,
              );
            }}
          />

          <AmenitiesFilter
            selectedSlugs={values.amenitySlugs}
            onChange={(amenitySlugs) => {
              updateFilter(
                "amenitySlugs",
                amenitySlugs,
              );
            }}
          />

          <button
            type="button"
            onClick={applySearch}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus:outline-none focus:ring-4 focus:ring-primary/20"
          >
            <Search
              aria-hidden
              className="size-4"
            />
            Buscar
          </button>
        </div>

        {activeFilterCount > 0 && (
          <div className="mt-5 flex justify-center border-t border-border/60 pt-4">
            <ActiveAccommodationFilters
              values={values}
              onChange={onChange}
              onClear={onClear}
            />
          </div>
        )}
      </div>
    </section>
  );
}

type PriceFilterProps = {
  value: string;
  onChange: (value: string) => void;
};

function PriceFilter({
  value,
  onChange,
}: PriceFilterProps) {
  return (
    <div>
      <label
        htmlFor="maximum-price"
        className="flex items-center gap-2 text-sm font-bold text-foreground"
      >
        <Tag
          aria-hidden
          className="size-4 text-primary"
        />

        Precio por noche
      </label>

      <div className="relative mt-2">
        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-bold text-muted-foreground">
          $
        </span>

        <input
          id="maximum-price"
          type="number"
          min={0}
          step={1000}
          inputMode="numeric"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          placeholder="Sin límite"
          className="min-h-12 w-full rounded-xl border border-border bg-background pl-8 pr-3.5 text-sm font-semibold text-foreground outline-none transition placeholder:font-normal placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
        />
      </div>
    </div>
  );
}

type FilterSelectProps = {
  id: string;
  label: string;
  icon: ReactNode;
  value: number;
  options: Array<{
    value: number;
    label: string;
  }>;
  onChange: (value: string) => void;
};

function FilterSelect({
  id,
  label,
  icon,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-bold text-foreground"
      >
        <span className="text-primary">
          {icon}
        </span>

        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-3.5 text-sm font-semibold text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

type ToggleFilterProps = {
  label: string;
  checked: boolean;
  icon: ReactNode;
  onChange: (checked: boolean) => void;
};

function ToggleFilter({
  label,
  checked,
  icon,
  onChange,
}: ToggleFilterProps) {
  return (
    <div>
      <p className="text-sm font-bold text-foreground">
        Característica
      </p>

      <label
        className={[
          "mt-2 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition",
          checked
            ? "border-primary bg-secondary text-primary"
            : "border-border bg-background text-foreground/80 hover:bg-muted/40",
        ].join(" ")}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
          className="sr-only"
        />

        {icon}
        {label}
      </label>
    </div>
  );
}

type AmenitiesFilterProps = {
  selectedSlugs: string[];
  onChange: (selectedSlugs: string[]) => void;
};

function AmenitiesFilter({
  selectedSlugs,
  onChange,
}: AmenitiesFilterProps) {
  function toggleAmenity(
    amenitySlug: string,
  ): void {
    if (selectedSlugs.includes(amenitySlug)) {
      onChange(
        selectedSlugs.filter(
          (slug) => slug !== amenitySlug,
        ),
      );

      return;
    }

    onChange([
      ...selectedSlugs,
      amenitySlug,
    ]);
  }

  const selectedLabel =
    selectedSlugs.length === 0
      ? "Seleccionar"
      : `${selectedSlugs.length} seleccionados`;

  return (
    <div className="relative">
      <p className="flex items-center gap-2 text-sm font-bold text-foreground">
        <Sparkles
          aria-hidden
          className="size-4 text-primary"
        />

        Amenities
      </p>

      <details className="group relative mt-2">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl border border-border bg-background px-3.5 text-sm font-semibold text-foreground transition hover:bg-muted/40 focus:outline-none focus:ring-4 focus:ring-primary/15 [&::-webkit-details-marker]:hidden">
          <span className="truncate">
            {selectedLabel}
          </span>

          <ChevronDown
            aria-hidden
            className="size-4 text-muted-foreground transition group-open:rotate-180"
          />
        </summary>

        <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-border bg-white p-3 shadow-xl">
          <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Seleccioná amenities
          </p>

          <div className="space-y-1">
            {AVAILABLE_AMENITIES.map(
              (amenity) => {
                const isSelected =
                  selectedSlugs.includes(
                    amenity.slug,
                  );

                return (
                  <label
                    key={amenity.slug}
                    className={[
                      "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      isSelected
                        ? "bg-secondary font-bold text-primary"
                        : "text-foreground hover:bg-muted/50",
                    ].join(" ")}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        toggleAmenity(
                          amenity.slug,
                        );
                      }}
                      className="size-4 accent-primary"
                    />

                    {amenity.name}
                  </label>
                );
              },
            )}
          </div>
        </div>
      </details>
    </div>
  );
}