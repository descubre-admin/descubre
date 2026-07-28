import type { Metadata } from "next";
import { Heart } from "lucide-react";

import { FavoritesPageClient } from "@/components/favorites/FavoritesPageClient";

export const metadata: Metadata = {
  title: "Mis favoritos",
  description:
    "Consultá los alojamientos que guardaste como favoritos en Descubre.",
};

export default function FavoritesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Heart
              className="size-6"
              aria-hidden="true"
            />
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Descubre
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Mis favoritos
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Encontrá rápidamente los alojamientos que
            guardaste para comparar y consultar más
            adelante.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <FavoritesPageClient />
      </section>
    </main>
  );
}