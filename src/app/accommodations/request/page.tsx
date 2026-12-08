import Link from "next/link";

import { getActiveLocalities } from "@/services/localityService";
import { retaToday } from "@/lib/travelerRequestMatching";

import { TravelerRequestForm } from "./TravelerRequestForm";

export default async function TravelerRequestPage({ searchParams }: {
  searchParams: Promise<{ error?: string; localidad?: string }>;
}) {
  const [{ error, localidad }, localities] = await Promise.all([searchParams, getActiveLocalities()]);
  const initialCity = localities.find(({ slug }) => slug === (localidad ?? "reta"));

  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-6 sm:px-6">
      <div className="flex flex-wrap justify-between gap-3 text-sm font-semibold text-primary">
        <Link href="/accommodations/request/mine">Mis solicitudes</Link>
      </div>
      <header className="mt-5 rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-10">
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Solicitá alojamiento</h1>
        <p className="mt-3 max-w-xl">Contanos cómo viajás y recibí propuestas por WhatsApp de alojamientos que coincidan con tu búsqueda.</p>
      </header>
      {error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {localities.length ? (
        <TravelerRequestForm key={initialCity?.slug ?? ""} today={retaToday()} initialCity={initialCity?.slug ?? ""}
          localities={localities.map(({ slug, name, province }) => ({ slug, name: `${name}, ${province}` }))} />
      ) : <p className="mt-4">Por ahora no hay destinos disponibles para recibir solicitudes.</p>}
    </main>
  );
}
