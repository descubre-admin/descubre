import type { Metadata } from "next";

import { getPublishedAccommodations } from "@/services/accommodationService";
import { formatCurrency } from "@/utils/formatCurrency";

export const metadata: Metadata = {
  title: "Alojamientos en Reta",
  description:
    "Encontrá casas, departamentos y cabañas para hospedarte en Reta.",
};

export default async function AccommodationsPage() {
  const accommodations =
    await getPublishedAccommodations("reta");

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

          <p className="mt-4 text-slate-600">
            {accommodations.length} alojamientos encontrados
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {accommodations.map((accommodation) => (
            <article
              key={accommodation.id}
              className="rounded-2xl border bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-semibold text-slate-950">
                {accommodation.name}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {accommodation.description}
              </p>

              <p className="mt-5 text-2xl font-bold text-slate-950">
                {accommodation.pricePerNight !== null
                  ? formatCurrency(accommodation.pricePerNight)
                  : "Consultar"}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Capacidad para {accommodation.capacity} personas
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}