"use client";

import Link from "next/link";
import {
  BriefcaseBusiness,
  Check,
  Search,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";
import { getBusinessOpenStatus } from "@/utils/businessHours";

type PublicBusinessesExplorerProps = {
  businesses: PublicEstablishment[];
};

function normalizeSearchValue(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function PublicBusinessesExplorer({
  businesses,
}: PublicBusinessesExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const categories = useMemo(
    () =>
      Array.from(new Set(businesses.map((business) => business.categoryName))).sort(
        (firstCategory, secondCategory) =>
          firstCategory.localeCompare(secondCategory, "es"),
      ),
    [businesses],
  );

  const filteredBusinesses = useMemo(() => {
    const normalizedSearch = normalizeSearchValue(search.trim());

    return businesses.filter((business) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          business.name,
          business.description ?? "",
          business.categoryName,
          business.cityName,
          business.address ?? "",
        ].some((value) =>
          normalizeSearchValue(value).includes(normalizedSearch),
        );

      const matchesCategory =
        !selectedCategory || business.categoryName === selectedCategory;

      const matchesOpenNow =
        !openNowOnly || getBusinessOpenStatus(business.businessHours).isOpen;

      return matchesSearch && matchesCategory && matchesOpenNow;
    });
  }, [businesses, openNowOnly, search, selectedCategory]);

  const hasActiveFilters =
    search.trim().length > 0 || selectedCategory.length > 0 || openNowOnly;

  const featuredBusinesses = useMemo(() => businesses.slice(0, 3), [businesses]);

  function clearFilters() {
    setSearch("");
    setSelectedCategory("");
    setOpenNowOnly(false);
  }

  return (
    <>
      <section className="border-b border-border/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pb-7 sm:pt-10 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary/70">
                Explorar
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-[#13283f] sm:text-4xl">
                Negocios en Reta
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Encontrá dónde comer, comprar, resolver y disfrutar en Reta.
              </p>
            </div>

            <div className="w-full lg:max-w-xl">
              <label htmlFor="business-search" className="sr-only">
                Buscar negocios
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-slate-400"
                  aria-hidden
                />
                <input
                  id="business-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="¿Qué estás buscando?"
                  autoComplete="off"
                  className="min-h-14 w-full rounded-2xl border border-border bg-[#f8fafb] py-4 pl-14 pr-5 text-base font-medium text-[#13283f] outline-none transition placeholder:text-slate-400 focus:border-primary/40 focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="border-b border-border/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`min-h-11 shrink-0 rounded-2xl px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  selectedCategory === ""
                    ? "bg-[#0D2B45] text-white shadow-sm"
                    : "border border-border bg-[#fbf8f5] text-[#13283f] hover:border-primary/30 hover:bg-white"
                }`}
              >
                Todos
              </button>

              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-11 shrink-0 rounded-2xl px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                    selectedCategory === category
                      ? "bg-[#0D2B45] text-white shadow-sm"
                      : "border border-border bg-[#fbf8f5] text-[#13283f] hover:border-primary/30 hover:bg-white"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-full bg-[#fbf8f5] px-4 text-sm font-bold text-[#31445a] ring-1 ring-border/70 transition hover:bg-white">
              <span className={`size-2 rounded-full ${openNowOnly ? "bg-emerald-500" : "bg-slate-300"}`} />
              Abiertos ahora
              <span
                className={`relative h-6 w-11 rounded-full transition ${openNowOnly ? "bg-emerald-500" : "bg-slate-300"}`}
                aria-hidden
              >
                <span
                  className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition ${openNowOnly ? "left-6" : "left-1"}`}
                />
              </span>
              <input
                type="checkbox"
                checked={openNowOnly}
                onChange={(event) => setOpenNowOnly(event.target.checked)}
                className="sr-only"
              />
            </label>
          </div>

          {hasActiveFilters ? (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="size-4" aria-hidden />
                Limpiar filtros
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {!hasActiveFilters && featuredBusinesses.length > 0 ? (
          <section aria-labelledby="featured-businesses-title">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[#13283f]">
                  <Sparkles className="size-5 text-amber-500" aria-hidden />
                  <h2
                    id="featured-businesses-title"
                    className="text-2xl font-black tracking-tight sm:text-3xl"
                  >
                    Destacados en Reta
                  </h2>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Algunas propuestas para empezar a descubrir.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredBusinesses.map((business) => (
                <PublicBusinessCard
                  key={`featured-${business.id}`}
                  business={business}
                  featured
                />
              ))}
            </div>
          </section>
        ) : null}

        <section
          aria-labelledby="all-businesses-title"
          className={!hasActiveFilters && featuredBusinesses.length > 0 ? "mt-12" : ""}
        >
          <div className="flex flex-col gap-3 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="all-businesses-title"
                className="text-2xl font-black tracking-tight text-[#13283f] sm:text-3xl"
              >
                {hasActiveFilters ? "Resultados" : "Todos los lugares"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Encontrá el lugar que necesitás y conocé todos sus detalles.
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold text-muted-foreground" aria-live="polite">
              {filteredBusinesses.length} {filteredBusinesses.length === 1 ? "lugar encontrado" : "lugares encontrados"}
            </p>
          </div>

          {filteredBusinesses.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBusinesses.map((business) => (
                <PublicBusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[2rem] border border-dashed border-border bg-white px-6 py-14 text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-secondary text-primary">
                <Store className="size-7" aria-hidden />
              </div>
              <h3 className="mt-5 text-xl font-black tracking-tight text-foreground">
                No encontramos resultados
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                Probá con otra búsqueda o eliminá los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <X className="size-4" aria-hidden />
                Limpiar búsqueda
              </button>
            </div>
          )}
        </section>

        <section className="mt-12 rounded-[2rem] border border-[#eadfd4] bg-[#fffaf6] px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <BriefcaseBusiness className="size-6" aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-black text-[#13283f]">
                  ¿Sos dueño de un negocio?
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Sumá tu negocio a Descubre Reta y llegá a más personas.
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700 sm:hidden">
                  <Check className="size-4" aria-hidden />
                  Publicación simple y directa
                </div>
              </div>
            </div>

            <Link
              href="/pricing#planes"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-[#0D2B45] px-6 text-sm font-bold text-white transition hover:bg-[#153b5c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D2B45] focus-visible:ring-offset-2"
            >
              Publicar mi negocio
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
