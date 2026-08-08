import type { Metadata } from "next";
import Link from "next/link";
import { Building2 } from "lucide-react";

import { PublicBusinessesExplorer } from "@/components/businesses/PublicBusinessesExplorer";
import { getPublishedBusinesses } from "@/services/publicEstablishmentService";

export const metadata: Metadata = {
  title: "Negocios | Descubre",
  description:
    "Descubrí comercios, gastronomía, servicios y propuestas locales disponibles en Descubre.",
};

export default async function BusinessesPage() {
  const businesses = await getPublishedBusinesses();

  if (businesses.length === 0) {
    return (
      <main className="min-h-screen bg-[#f8fafb]">
        <section className="border-b border-border/70 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] border border-dashed border-border bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-secondary text-primary">
              <Building2 className="size-9" aria-hidden />
            </div>
            <p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-primary">
              Próximamente
            </p>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Todavía no hay negocios publicados
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
              Cuando se publiquen nuevos comercios y servicios, vas a poder encontrarlos acá.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl bg-primary px-6 text-sm font-bold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Volver al inicio
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafb]">
      <PublicBusinessesExplorer businesses={businesses} />
    </main>
  );
}
