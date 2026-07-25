import type { Metadata } from "next";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";

import { accommodations } from "@/data/accommodations";

export const metadata: Metadata = {
  title: "Alojamientos en Reta",
  description:
    "Encontrá casas, departamentos y cabañas para hospedarte en Reta.",
};

export default function AccommodationsPage() {
  return (
    <div className="bg-slate-50">
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
            Descubre Reta
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Alojamientos
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            Encontrá el lugar ideal para disfrutar tu estadía en Reta.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <p className="text-sm text-slate-600">
            {accommodations.length} alojamientos encontrados
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {accommodations.map((accommodation) => (
            <AccommodationCard
              key={accommodation.id}
              accommodation={accommodation}
            />
          ))}
        </div>
      </section>
    </div>
  );
}