"use client";

import type { ReactNode } from "react";
import {
  Car,
  PawPrint,
  Sparkles,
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
    values.adults > 0 ||
    values.children > 0 ||
    values.babies > 0 ||
    values.pets > 0 ||
    values.minimumBedrooms > 0 ||
    values.minimumPrice !== "" ||
    values.maximumPrice !== "" ||
    values.hasGarage ||
    values.allowsPets ||
    values.amenitySlugs.length > 0;

  if (!hasActiveFilters) {
    return null;
  }

  function clearFilter<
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

  function removeAmenity(
    amenitySlug: string,
  ): void {
    clearFilter(
      "amenitySlugs",
      values.amenitySlugs.filter(
        (slug) => slug !== amenitySlug,
      ),
    );
  }

  return (
    <section
      aria-label="Filtros activos"
      className="flex flex-wrap items-center gap-2"
    >
      <p className="mr-1 text-sm font-semibold text-muted-foreground">
        Filtros activos:
      </p>

      {(values.adults > 0 || values.children > 0 || values.babies > 0 || values.pets > 0) && (
        <FilterChip
          label={formatGuestSummary(values)}
          icon={<Users aria-hidden className="size-3.5" />}
          onRemove={() => {
            onChange({
              ...values,
              adults: 0,
              children: 0,
              babies: 0,
              pets: 0,
            });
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

      {(values.minimumPrice !== "" || values.maximumPrice !== "") && (
        <FilterChip
          label={formatPriceRange(values.minimumPrice, values.maximumPrice)}
          onRemove={() => {
            onChange({ ...values, minimumPrice: "", maximumPrice: "" });
          }}
        />
      )}

      {values.hasGarage && (
        <FilterChip
          label="Cochera"
          icon={
            <Car
              aria-hidden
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
              aria-hidden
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

      {values.amenitySlugs.map(
        (amenitySlug) => (
          <FilterChip
            key={amenitySlug}
            label={formatAmenityName(
              amenitySlug,
            )}
            icon={
              <Sparkles
                aria-hidden
                className="size-3.5"
              />
            }
            onRemove={() => {
              removeAmenity(
                amenitySlug,
              );
            }}
          />
        ),
      )}

      <button
        type="button"
        onClick={onClear}
        className="ml-1 inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-semibold text-primary transition hover:bg-secondary hover:underline focus:outline-none focus:ring-4 focus:ring-primary/15"
      >
        Limpiar todos
      </button>
    </section>
  );
}

type FilterChipProps = {
  label: string;
  icon?: ReactNode;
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

      <span>{label}</span>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar filtro ${label}`}
        className="inline-flex size-6 items-center justify-center rounded-full transition hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <X
          aria-hidden
          className="size-3.5"
        />
      </button>
    </span>
  );
}

function formatGuestSummary(values: AccommodationFilterValues): string {
  const totalGuests = values.adults + values.children;
  const parts = [
    totalGuests > 0 ? `${totalGuests} ${totalGuests === 1 ? "huésped" : "huéspedes"}` : "",
    values.babies > 0 ? `${values.babies} ${values.babies === 1 ? "bebé" : "bebés"}` : "",
    values.pets > 0 ? `${values.pets} ${values.pets === 1 ? "mascota" : "mascotas"}` : "",
  ].filter(Boolean);

  return parts.join(", ");
}

function formatPriceRange(minimum: string, maximum: string): string {
  if (minimum && maximum) return `${formatPrice(minimum)} – ${formatPrice(maximum)}`;
  if (minimum) return `Desde ${formatPrice(minimum)}`;
  return `Hasta ${formatPrice(maximum)}`;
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

function formatAmenityName(
  slug: string,
): string {
  const amenityNames: Record<
    string,
    string
  > = {
    wifi: "WiFi",
    parrilla: "Parrilla",
    pileta: "Pileta",
    piscina: "Piscina",
    "aire-acondicionado":
      "Aire acondicionado",
    television: "Televisión",
    tv: "Televisión",
    "cocina-equipada":
      "Cocina equipada",
    "vista-al-mar":
      "Vista al mar",
    balcon: "Balcón",
    jardin: "Jardín",
    lavarropas: "Lavarropas",
    calefaccion: "Calefacción",
  };

  return (
    amenityNames[slug] ??
    slug
      .split("-")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1),
      )
      .join(" ")
  );
}