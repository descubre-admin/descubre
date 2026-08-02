import Link from "next/link";
import { Plus, Store } from "lucide-react";

import { EstablishmentCard } from "@/components/dashboard/EstablishmentCard";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

type BusinessesSectionProps = {
  businesses: ManagedEstablishment[];
};

export function BusinessesSection({
  businesses,
}: BusinessesSectionProps) {
  const businessesCount = businesses.length;

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
              Comercios
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
              Mis comercios
            </h1>

            <p className="mt-3 text-base leading-7 text-slate-600">
              Administrá los comercios publicados en Descubre.
            </p>
          </div>

          <Link
            href="/dashboard/establishments/new?category=businesses"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0D2B45]"
          >
            <Plus className="size-4" aria-hidden />
            Nuevo comercio
          </Link>
        </header>

        <section className="mt-8">
          {businessesCount > 0 ? (
            <>
              <p className="mb-5 text-sm text-slate-600">
                {businessesCount === 1
                  ? "Tenés 1 comercio para administrar."
                  : `Tenés ${businessesCount} comercios para administrar.`}
              </p>

              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {businesses.map((business) => (
                  <EstablishmentCard
                    key={business.id}
                    establishment={business}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-[#E7F5F5] text-[#127D8B]">
                <Store className="size-7" aria-hidden />
              </span>

              <h2 className="mt-5 text-xl font-bold text-[#0D2B45]">
                Todavía no tenés comercios
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                Creá tu primer comercio para publicar su información,
                fotografías y promociones.
              </p>

              <Link
                href="/dashboard/establishments/new?category=businesses"
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white transition hover:bg-[#0D2B45]"
              >
                <Plus className="size-4" aria-hidden />
                Crear comercio
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}