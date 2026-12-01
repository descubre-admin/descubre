import Link from "next/link";

import { retaToday } from "@/lib/travelerRequestMatching";

import { TravelerRequestForm } from "./TravelerRequestForm";

export default async function TravelerRequestPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-6 sm:px-6">
      <div className="flex flex-wrap justify-between gap-3 text-sm font-semibold text-primary">
        <Link href="/accommodations">Volver a alojamientos</Link>
        <Link href="/accommodations/request/mine">Mis solicitudes</Link>
      </div>
      <header className="mt-5 rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-10">
        <p className="text-sm font-semibold">Balneario Reta</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Encontrá dónde quedarte en Reta</h1>
        <p className="mt-3 max-w-xl">Contanos cómo viajás y recibí propuestas por WhatsApp de alojamientos que coincidan con tu búsqueda.</p>
      </header>
      {error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <TravelerRequestForm today={retaToday()} />
    </main>
  );
}
