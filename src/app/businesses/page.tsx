import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Compass,
  MapPin,
  Sparkles,
  Store,
} from "lucide-react";

import { getPublishedBusinesses } from "@/services/publicEstablishmentService";
import { PublicBusinessesExplorer } from "@/components/businesses/PublicBusinessesExplorer";
export const metadata: Metadata = {
  title: "Negocios | Descubre",
  description:
    "Descubrí comercios, gastronomía, servicios y propuestas locales disponibles en Descubre.",
};

export default async function BusinessesPage() {
  const businesses = await getPublishedBusinesses();

  const availableCities = new Set(
    businesses.map((business) => business.cityName),
  ).size;

  const availableCategories = new Set(
    businesses.map((business) => business.categoryName),
  ).size;

  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 size-80 rounded-full bg-secondary/70 blur-3xl"
        />

        <div
          aria-hidden
          className="absolute -bottom-40 -left-24 size-80 rounded-full bg-indigo-100/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden
            />

            Volver al inicio
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end">
            <div>
              <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary shadow-sm">
                <Store
                  className="size-7"
                  aria-hidden
                />
              </div>

              <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-primary">
                Descubre
              </p>

              <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Negocios y propuestas locales
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Encontrá comercios, gastronomía,
                servicios y distintas propuestas para
                conocer y disfrutar durante tu estadía.
              </p>
            </div>

            {businesses.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-border bg-white/80 p-4 text-center shadow-sm backdrop-blur">
                  <Store
                    className="mx-auto size-5 text-primary"
                    aria-hidden
                  />

                  <p className="mt-3 text-2xl font-black text-foreground">
                    {businesses.length}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {businesses.length === 1
                      ? "Negocio"
                      : "Negocios"}
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-white/80 p-4 text-center shadow-sm backdrop-blur">
                  <MapPin
                    className="mx-auto size-5 text-primary"
                    aria-hidden
                  />

                  <p className="mt-3 text-2xl font-black text-foreground">
                    {availableCities}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {availableCities === 1
                      ? "Ciudad"
                      : "Ciudades"}
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-white/80 p-4 text-center shadow-sm backdrop-blur">
                  <Compass
                    className="mx-auto size-5 text-primary"
                    aria-hidden
                  />

                  <p className="mt-3 text-2xl font-black text-foreground">
                    {availableCategories}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {availableCategories === 1
                      ? "Categoría"
                      : "Categorías"}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {businesses.length === 0 ? (
          <div className="overflow-hidden rounded-3xl border border-dashed border-border bg-white shadow-sm">
            <div className="px-6 py-16 text-center sm:px-10 sm:py-20">
              <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-secondary text-primary">
                <Building2
                  className="size-9"
                  aria-hidden
                />
              </div>

              <p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-primary">
                Próximamente
              </p>

              <h2 className="mt-3 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                Todavía no hay negocios publicados
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
                Cuando se publiquen nuevos comercios,
                servicios y propuestas locales, vas a
                poder encontrarlos en esta sección.
              </p>

              <Link
                href="/"
                className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Volver al inicio
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-7 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles
                    className="size-5"
                    aria-hidden
                  />

                  <p className="text-sm font-bold uppercase tracking-[0.14em]">
                    Explorá
                  </p>
                </div>

                <h2 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                  Negocios disponibles
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Seleccioná una propuesta para conocer
                  sus detalles y formas de contacto.
                </p>
              </div>

              <p className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-bold text-muted-foreground shadow-sm ring-1 ring-border">
                {businesses.length}{" "}
                {businesses.length === 1
                  ? "resultado"
                  : "resultados"}
              </p>
            </div>

            <PublicBusinessesExplorer businesses={businesses} />
          </>
        )}
      </section>
    </main>
  );
}