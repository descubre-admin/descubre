import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Building2,
  Car,
  MapPin,
  PawPrint,
  ShowerHead,
  Users,
  Waves,
} from "lucide-react";

import { getPublishedAccommodations } from "@/services/accommodationService";
import { formatCurrency } from "@/utils/formatCurrency";

export const metadata: Metadata = {
  title: "Alojamientos en Reta",
  description:
    "Encontrá casas, departamentos y cabañas para hospedarte en Reta.",
};

function getResultsLabel(count: number): string {
  if (count === 0) {
    return "Todavía no hay alojamientos disponibles";
  }

  if (count === 1) {
    return "1 alojamiento disponible";
  }

  return `${count} alojamientos disponibles`;
}

export default async function AccommodationsPage() {
  const accommodations = await getPublishedAccommodations("reta");

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.12),transparent_38%)]" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-700">
              <Waves className="size-4" />
              Descubre Reta
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Encontrá tu alojamiento en Reta
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Explorá casas, departamentos y cabañas para disfrutar tu estadía
              cerca del mar.
            </p>

            <div className="mt-7 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
              <Building2 className="size-4 text-sky-700" />
              {getResultsLabel(accommodations.length)}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {accommodations.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {accommodations.map((accommodation) => (
              <article
                key={accommodation.id}
                className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-200/70"
              >
                <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-gradient-to-br from-sky-100 via-slate-100 to-slate-200">
                  <div className="flex size-20 items-center justify-center rounded-3xl border border-white/80 bg-white/85 text-sky-700 shadow-sm backdrop-blur">
                    <Building2 className="size-9" />
                  </div>

                  {accommodation.distanceToBeach !== null && (
                    <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                      <MapPin className="size-3.5" />
                      A {accommodation.distanceToBeach} m del mar
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h2 className="line-clamp-2 text-xl font-bold tracking-tight text-slate-950">
                    {accommodation.name}
                  </h2>

                  {accommodation.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                      {accommodation.description}
                    </p>
                  )}

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <div className="rounded-2xl bg-slate-50 p-3 text-center">
                      <Users className="mx-auto size-4 text-slate-500" />
                      <p className="mt-1.5 text-sm font-semibold text-slate-800">
                        {accommodation.capacity}
                      </p>
                      <p className="text-[11px] text-slate-500">personas</p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3 text-center">
                      <BedDouble className="mx-auto size-4 text-slate-500" />
                      <p className="mt-1.5 text-sm font-semibold text-slate-800">
                        {accommodation.bedrooms}
                      </p>
                      <p className="text-[11px] text-slate-500">dormitorios</p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3 text-center">
                      <ShowerHead className="mx-auto size-4 text-slate-500" />
                      <p className="mt-1.5 text-sm font-semibold text-slate-800">
                        {accommodation.bathrooms}
                      </p>
                      <p className="text-[11px] text-slate-500">baños</p>
                    </div>
                  </div>

                  {(accommodation.hasGarage || accommodation.allowsPets) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {accommodation.hasGarage && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                          <Car className="size-3.5" />
                          Cochera
                        </span>
                      )}

                      {accommodation.allowsPets && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                          <PawPrint className="size-3.5" />
                          Acepta mascotas
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-6">
                    <div className="flex items-end justify-between gap-4 border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Precio por noche
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-950">
                          {accommodation.pricePerNight !== null
                            ? formatCurrency(
                                accommodation.pricePerNight,
                              )
                            : "Consultar"}
                        </p>
                      </div>

                      <Link
                        href={`/establishments/${accommodation.slug}`}
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white transition hover:bg-slate-800"
                        aria-label={`Ver ${accommodation.name}`}
                      >
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-sky-50 text-sky-700">
              <Building2 className="size-9" />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-slate-950">
              Próximamente vas a encontrar alojamientos acá
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Estamos preparando nuevas opciones para que puedas hospedarte en
              Reta. Volvé a visitarnos pronto.
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Volver al inicio
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}