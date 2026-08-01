"use client";

import {
  Car,
  PawPrint,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";

export type AccommodationFilterValues = {
  minimumGuests: number;
  minimumBedrooms: number;
  maximumPrice: string;
  hasGarage: boolean;
  allowsPets: boolean;
};

type AccommodationFiltersProps = {
  values: AccommodationFilterValues;
  activeFilterCount: number;
  onChange: (
    values: AccommodationFilterValues,
  ) => void;
  onClear: () => void;
};

export const initialAccommodationFilters: AccommodationFilterValues = {
  minimumGuests: 0,
  minimumBedrooms: 0,
  maximumPrice: "",
  hasGarage: false,
  allowsPets: false,
};

export function AccommodationFilters({
  values,
  activeFilterCount,
  onChange,
  onClear,
}: AccommodationFiltersProps) {
  function updateFilter<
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
      aria-labelledby="accommodation-filters-title"
      className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
            <SlidersHorizontal
              aria-hidden="true"
              className="size-5"
            />
          </span>

          <div>
            <h2
              id="accommodation-filters-title"
              className="font-bold text-foreground"
            >
              Filtrar alojamientos
            </h2>

            <p className="text-sm text-muted-foreground">
              Ajustá la búsqueda según tus necesidades.
            </p>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground/80 transition hover:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15"
          >
            <X
              aria-hidden="true"
              className="size-4"
            />

            Limpiar {activeFilterCount}
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <FilterSelect
          id="minimum-guests"
          label="Huéspedes"
          icon={
            <Users
              aria-hidden="true"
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

        <div>
          <label
            htmlFor="maximum-price"
            className="text-sm font-semibold text-foreground"
          >
            Precio máximo por noche
          </label>

          <input
            id="maximum-price"
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            value={values.maximumPrice}
            onChange={(event) => {
              updateFilter(
                "maximumPrice",
                event.target.value,
              );
            }}
            placeholder="Sin límite"
            className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
          />
        </div>

        <ToggleFilter
          label="Con cochera"
          checked={values.hasGarage}
          icon={
            <Car
              aria-hidden="true"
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
              aria-hidden="true"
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
      </div>
    </section>
  );
}

type FilterSelectProps = {
  id: string;
  label: string;
  icon?: React.ReactNode;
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
        className="flex items-center gap-2 text-sm font-semibold text-foreground"
      >
        {icon}
        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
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
  icon: React.ReactNode;
  onChange: (checked: boolean) => void;
};

function ToggleFilter({
  label,
  checked,
  icon,
  onChange,
}: ToggleFilterProps) {
  return (
    <label
      className={`flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-xl border px-4 text-sm font-semibold transition ${
        checked
          ? "border-primary bg-secondary text-primary"
          : "border-border bg-background text-foreground/80 hover:bg-muted/40"
      }`}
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
  );
}