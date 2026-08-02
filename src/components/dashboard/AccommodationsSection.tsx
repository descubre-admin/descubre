import Link from "next/link";
import { BedDouble, Plus } from "lucide-react";

import { EstablishmentCard } from "@/components/dashboard/EstablishmentCard";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

type AccommodationsSectionProps = {
  accommodations: ManagedEstablishment[];
};

export function AccommodationsSection({
  accommodations,
}: AccommodationsSectionProps) {
  const accommodationsCount =
    accommodations.length;

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
              Alojamientos
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
              Mis alojamientos
            </h1>

            <p className="mt-3 text-base leading-7 text-slate-600">
              Administrá tus alojamientos, fotos,
              disponibilidad y publicación.
            </p>
          </div>

          <Link
            href="/dashboard/establishments/new?category=accommodations"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0D2B45]"
          >
            <Plus
              className="size-4"
              aria-hidden
            />

            Nuevo alojamiento
          </Link>
        </header>

        <section className="mt-8">
          {accommodationsCount > 0 ? (
            <>
              <p className="mb-5 text-sm text-slate-600">
                {accommodationsCount === 1
                  ? "Tenés 1 alojamiento para administrar."
                  : `Tenés ${accommodationsCount} alojamientos para administrar.`}
              </p>

              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {accommodations.map(
                  (accommodation) => (
                    <EstablishmentCard
                      key={accommodation.id}
                      establishment={
                        accommodation
                      }
                    />
                  ),
                )}
              </div>
            </>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <BedDouble
                  className="size-7"
                  aria-hidden
                />
              </span>

              <h2 className="mt-5 text-xl font-bold text-[#0D2B45]">
                Todavía no tenés alojamientos
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                Creá tu primer alojamiento para
                publicar su información, fotografías
                y disponibilidad.
              </p>

              <Link
                href="/dashboard/establishments/new?category=accommodations"
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white transition hover:bg-[#0D2B45]"
              >
                <Plus
                  className="size-4"
                  aria-hidden
                />

                Crear alojamiento
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}