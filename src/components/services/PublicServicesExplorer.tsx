"use client";

import Link from "next/link";
import {
  Check,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";
import { getBusinessOpenStatus } from "@/utils/businessHours";

type PublicServicesExplorerProps = {
  services: PublicEstablishment[];
};

function normalizeSearchValue(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function PublicServicesExplorer({
  services,
}: PublicServicesExplorerProps) {
  const [search, setSearch] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const filteredServices = useMemo(() => {
    const normalizedSearch = normalizeSearchValue(search.trim());

    return services.filter((service) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          service.name,
          service.description ?? "",
          service.cityName,
          service.address ?? "",
        ].some((value) =>
          normalizeSearchValue(value).includes(normalizedSearch),
        );

      const matchesOpenNow =
        !openNowOnly ||
        getBusinessOpenStatus(service.businessHours).isOpen;

      return matchesSearch && matchesOpenNow;
    });
  }, [openNowOnly, search, services]);

  const hasActiveFilters =
    search.trim().length > 0 || openNowOnly;

  const featuredServices = useMemo(
    () => services.slice(0, 3),
    [services],
  );

  function clearFilters() {
    setSearch("");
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
                Servicios en Reta
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Encontrá profesionales y servicios locales para resolver lo que necesites.
              </p>
            </div>

            <div className="w-full lg:max-w-xl">
              <label htmlFor="service-search" className="sr-only">
                Buscar servicios
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-slate-400"
                  aria-hidden
                />
                <input
                  id="service-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="¿Qué servicio necesitás?"
                  autoComplete="off"
                  className="min-h-14 w-full rounded-2xl border border-border bg-[#f8fafb] py-4 pl-14 pr-5 text-base font-medium text-[#13283f] outline-none transition placeholder:text-slate-400 focus:border-primary/40 focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border/70 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-full bg-[#fbf8f5] px-4 text-sm font-bold text-[#31445a] ring-1 ring-border/70 transition hover:bg-white">
            <span
              className={`size-2 rounded-full ${openNowOnly ? "bg-emerald-500" : "bg-slate-300"}`}
            />
            Disponibles ahora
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

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl px-3 text-sm font-bold text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
              Limpiar filtros
            </button>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {!hasActiveFilters && featuredServices.length > 0 ? (
          <section aria-labelledby="featured-services-title">
            <div className="flex items-center gap-2 text-[#13283f]">
              <Sparkles className="size-5 text-amber-500" aria-hidden />
              <h2
                id="featured-services-title"
                className="text-2xl font-black tracking-tight sm:text-3xl"
              >
                Servicios destacados
              </h2>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredServices.map((service) => (
                <PublicBusinessCard
                  key={`featured-${service.id}`}
                  business={service}
                  featured
                />
              ))}
            </div>
          </section>
        ) : null}

        <section className={!hasActiveFilters && featuredServices.length > 0 ? "mt-12" : ""}>
          <div className="flex flex-col gap-3 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-[#13283f] sm:text-3xl">
                {hasActiveFilters ? "Resultados" : "Todos los servicios"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Consultá cada ficha y contactá directamente al prestador.
              </p>
            </div>
            <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
              {filteredServices.length} {filteredServices.length === 1 ? "servicio encontrado" : "servicios encontrados"}
            </p>
          </div>

          {filteredServices.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredServices.map((service) => (
                <PublicBusinessCard key={service.id} business={service} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[2rem] border border-dashed border-border bg-white px-6 py-14 text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-secondary text-primary">
                <Wrench className="size-7" aria-hidden />
              </div>
              <h3 className="mt-5 text-xl font-black tracking-tight text-foreground">
                No encontramos servicios
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                Probá con otra búsqueda o eliminá los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:opacity-90"
              >
                <X className="size-4" aria-hidden />
                Limpiar búsqueda
              </button>
            </div>
          )}
        </section>

        <section className="mt-12 rounded-[2rem] border border-[#dce9ee] bg-[#f7fbfc] px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                <Wrench className="size-6" aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-black text-[#13283f]">
                  ¿Brindás un servicio?
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Sumalo a Descubre Reta para que turistas y vecinos puedan encontrarte.
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-sky-700 sm:hidden">
                  <Check className="size-4" aria-hidden />
                  Publicación simple y directa
                </div>
              </div>
            </div>

            <Link
              href="/pricing#planes"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-[#0D2B45] px-6 text-sm font-bold text-white transition hover:bg-[#153b5c]"
            >
              Publicar mi servicio
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
