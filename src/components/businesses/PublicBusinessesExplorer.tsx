"use client";

import {
  Search,
  SlidersHorizontal,
  Store,
  X,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";

import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";
import { getBusinessOpenStatus } from "@/utils/businessHours";

type PublicBusinessesExplorerProps = {
  businesses: PublicEstablishment[];
};

function normalizeSearchValue(
  value: string,
): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function PublicBusinessesExplorer({
  businesses,
}: PublicBusinessesExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] =
    useState("");
  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          businesses.map(
            (business) => business.cityName,
          ),
        ),
      ).sort((firstCity, secondCity) =>
        firstCity.localeCompare(
          secondCity,
          "es",
        ),
      ),
    [businesses],
  );

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          businesses.map(
            (business) =>
              business.categoryName,
          ),
        ),
      ).sort(
        (
          firstCategory,
          secondCategory,
        ) =>
          firstCategory.localeCompare(
            secondCategory,
            "es",
          ),
      ),
    [businesses],
  );

  const filteredBusinesses = useMemo(() => {
    const normalizedSearch =
      normalizeSearchValue(search.trim());

    return businesses.filter((business) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          business.name,
          business.description ?? "",
          business.categoryName,
          business.cityName,
        ].some((value) =>
          normalizeSearchValue(
            value,
          ).includes(normalizedSearch),
        );

      const matchesCity =
        !selectedCity ||
        business.cityName === selectedCity;

      const matchesCategory =
        !selectedCategory ||
        business.categoryName ===
          selectedCategory;

      const matchesOpenNow =
        !openNowOnly ||
        getBusinessOpenStatus(
          business.businessHours,
        ).isOpen;

      return (
        matchesSearch &&
        matchesCity &&
        matchesCategory &&
        matchesOpenNow
      );
    });
  }, [
    businesses,
    search,
    selectedCategory,
    selectedCity,
    openNowOnly,
  ]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedCity.length > 0 ||
    selectedCategory.length > 0 ||
    openNowOnly;

  function clearFilters() {
    setSearch("");
    setSelectedCity("");
    setSelectedCategory("");
    setOpenNowOnly(false);
  }

  return (
    <div>
      <section
        aria-label="Buscar y filtrar negocios"
        className="rounded-3xl border border-border bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <SlidersHorizontal
              className="size-5"
              aria-hidden
            />
          </span>

          <div>
            <h2 className="font-bold text-foreground">
              Encontrá lo que buscás
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Buscá por nombre o filtrá por
              ciudad y categoría.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_200px_200px_180px]">
          <div>
            <label
              htmlFor="business-search"
              className="mb-2 block text-sm font-bold text-foreground/80"
            >
              Buscar
            </label>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground/70"
                aria-hidden
              />

              <input
                id="business-search"
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Nombre, servicio o categoría..."
                autoComplete="off"
                className="min-h-12 w-full rounded-2xl border border-border bg-background py-3 pl-12 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 hover:border-border focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="business-city"
              className="mb-2 block text-sm font-bold text-foreground/80"
            >
              Ciudad
            </label>

            <select
              id="business-city"
              value={selectedCity}
              onChange={(event) =>
                setSelectedCity(
                  event.target.value,
                )
              }
              className="min-h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm font-medium text-foreground/80 outline-none transition hover:border-border focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
            >
              <option value="">
                Todas las ciudades
              </option>

              {cities.map((city) => (
                <option
                  key={city}
                  value={city}
                >
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="business-category"
              className="mb-2 block text-sm font-bold text-foreground/80"
            >
              Categoría
            </label>

            <select
              id="business-category"
              value={selectedCategory}
              onChange={(event) =>
                setSelectedCategory(
                  event.target.value,
                )
              }
              className="min-h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm font-medium text-foreground/80 outline-none transition hover:border-border focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
            >
              <option value="">
                Todas las categorías
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>

          <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-2xl border border-border bg-background px-4 text-sm font-bold text-foreground/80 transition hover:bg-muted/40">
            <input
              type="checkbox"
              checked={openNowOnly}
              onChange={(event) => setOpenNowOnly(event.target.checked)}
              className="size-4 accent-primary"
            />
            Abiertos ahora
          </label>
        </div>

        {hasActiveFilters ? (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <X
                className="size-4"
                aria-hidden
              />

              Limpiar filtros
            </button>
          </div>
        ) : null}
      </section>

      <div className="mt-8 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <p
          className="text-sm font-semibold text-muted-foreground"
          aria-live="polite"
        >
          {filteredBusinesses.length}{" "}
          {filteredBusinesses.length === 1
            ? "negocio encontrado"
            : "negocios encontrados"}
        </p>

        {hasActiveFilters ? (
          <p className="text-xs font-semibold text-primary">
            Resultados filtrados
          </p>
        ) : null}
      </div>

      {filteredBusinesses.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredBusinesses.map(
            (business) => (
              <PublicBusinessCard
                key={business.id}
                business={business}
              />
            ),
          )}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-white px-6 py-14 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-secondary text-primary">
            <Store
              className="size-7"
              aria-hidden
            />
          </div>

          <h3 className="mt-5 text-xl font-black tracking-tight text-foreground">
            No encontramos resultados
          </h3>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Probá con otro nombre, ciudad o
            categoría, o eliminá los filtros
            seleccionados.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <X
              className="size-4"
              aria-hidden
            />

            Limpiar búsqueda
          </button>
        </div>
      )}
    </div>
  );
}