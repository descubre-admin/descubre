import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Store,
} from "lucide-react";

import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import { getPublishedBusinesses } from "@/services/publicEstablishmentService";

export const metadata: Metadata = {
  title: "Negocios",
  description:
    "Descubrí comercios, gastronomía, servicios y propuestas locales.",
};

export default async function BusinessesPage() {
  const businesses =
    await getPublishedBusinesses();

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />

            Volver al inicio
          </Link>

          <div className="mt-8 flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Store
              className="size-6"
              aria-hidden="true"
            />
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-sky-700">
            Descubre
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Negocios
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Encontrá comercios, propuestas gastronómicas,
            servicios y otros negocios para disfrutar
            durante tu estadía.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {businesses.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-sky-50 text-sky-700">
              <Building2
                className="size-7"
                aria-hidden="true"
              />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-950">
              Todavía no hay negocios publicados
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Próximamente vas a poder descubrir
              comercios, servicios y propuestas locales
              desde esta sección.
            </p>

            <Link
              href="/"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-600 px-5 text-sm font-bold text-white transition hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
            >
              Volver al inicio
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm font-semibold text-slate-500">
              {businesses.length}{" "}
              {businesses.length === 1
                ? "negocio disponible"
                : "negocios disponibles"}
            </p>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {businesses.map((business) => (
                <PublicBusinessCard
                  key={business.id}
                  business={business}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}