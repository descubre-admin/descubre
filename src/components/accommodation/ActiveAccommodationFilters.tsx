"use client";

import {
  Car,
  PawPrint,
  Users,
  X,
} from "lucide-react";

import type { AccommodationFilterValues } from "@/components/accommodation/AccommodationFilters";

type ActiveAccommodationFiltersProps = {
  values: AccommodationFilterValues;
  onChange: (
    values: AccommodationFilterValues,
  ) => void;
  onClear: () => void;
};

export function ActiveAccommodationFilters({
  values,
  onChange,
  onClear,
}: ActiveAccommodationFiltersProps) {
  const hasActiveFilters =
    values.minimumGuests > 0 ||
    values.minimumBedrooms > 0 ||
    values.maximumPrice !== "" ||
    values.hasGarage ||
    values.allowsPets;

  if (!hasActiveFilters) {
    return null;
  }

  function clearFilter<
    Key extends keyof AccommodationFilterValues,
  >(
    key: Key,
    value: AccommodationFilterValues[Key],
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <section
      aria-label="Filtros activos"
      className="flex flex-wrap items-center gap-2"
    >
      <p className="mr-1 text-sm font-semibold text-muted-foreground">
        Filtros activos:
      </p>

      {values.minimumGuests > 0 && (
        <FilterChip
          label={`${values.minimumGuests}+ huéspedes`}
          icon={
            <Users
              aria-hidden="true"
              className="size-3.5"
            />
          }
          onRemove={() => {
            clearFilter(
              "minimumGuests",
              0,
            );
          }}
        />
      )}

      {values.minimumBedrooms > 0 && (
        <FilterChip
          label={`${values.minimumBedrooms}+ ${
            values.minimumBedrooms === 1
              ? "dormitorio"
              : "dormitorios"
          }`}
          onRemove={() => {
            clearFilter(
              "minimumBedrooms",
              0,
            );
          }}
        />
      )}

      {values.maximumPrice !== "" && (
        <FilterChip
          label={`Hasta ${formatPrice(
            values.maximumPrice,
          )}`}
          onRemove={() => {
            clearFilter(
              "maximumPrice",
              "",
            );
          }}
        />
      )}

      {values.hasGarage && (
        <FilterChip
          label="Cochera"
          icon={
            <Car
              aria-hidden="true"
              className="size-3.5"
            />
          }
          onRemove={() => {
            clearFilter(
              "hasGarage",
              false,
            );
          }}
        />
      )}

      {values.allowsPets && (
        <FilterChip
          label="Mascotas"
          icon={
            <PawPrint
              aria-hidden="true"
              className="size-3.5"
            />
          }
          onRemove={() => {
            clearFilter(
              "allowsPets",
              false,
            );
          }}
        />
      )}

      <button
        type="button"
        onClick={onClear}
        className="ml-1 text-sm font-semibold text-primary transition hover:underline focus:outline-none focus:ring-4 focus:ring-primary/15"
      >
        Limpiar todos
      </button>
    </section>
  );
}

type FilterChipProps = {
  label: string;
  icon?: React.ReactNode;
  onRemove: () => void;
};

function FilterChip({
  label,
  icon,
  onRemove,
}: FilterChipProps) {
  return (
    <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-primary/20 bg-secondary px-3 text-sm font-semibold text-primary">
      {icon}

      {label}

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar filtro ${label}`}
        className="inline-flex size-6 items-center justify-center rounded-full transition hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <X
          aria-hidden="true"
          className="size-3.5"
        />
      </button>
    </span>
  );
}

function formatPrice(
  value: string,
): string {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return value;
  }

  return new Intl.NumberFormat(
    "es-AR",
    {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0,
    },
  ).format(numberValue);
}