import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccommodationExplorer } from "@/components/accommodation/AccommodationExplorer";
import { TravelerRequestLinks } from "@/components/accommodation/TravelerRequestLinks";
import { getPublishedAccommodations } from "@/services/accommodationService";
import { getActiveLocalities } from "@/services/localityService";

type Props = {
  params: Promise<{ citySlug: string }>;
  searchParams: Promise<{ search?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { citySlug } = await params;
  const locality = (await getActiveLocalities()).find(({ slug }) => slug === citySlug);
  return locality ? { title: `Alojamientos en ${locality.name}` } : {};
}

export default async function LocalityAccommodationsPage({ params, searchParams }: Props) {
  const [{ citySlug }, { search }, localities] = await Promise.all([params, searchParams, getActiveLocalities()]);
  const locality = localities.find(({ slug }) => slug === citySlug);
  if (!locality) notFound();

  const accommodations = await getPublishedAccommodations(locality.slug);
  return <main className="min-h-screen bg-background">
    <h1 className="mx-auto max-w-7xl px-4 pt-6 text-2xl font-bold sm:px-6 lg:px-8">Alojamientos en {locality.name}</h1>
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-6 lg:px-8">
      <p className="text-sm text-muted-foreground">¿Querés recibir opciones para tu viaje?</p>
      <TravelerRequestLinks citySlug={citySlug} />
    </div>
    <AccommodationExplorer key={citySlug} accommodations={accommodations} localityName={locality.name}
      initialSearch={Array.isArray(search) ? search[0] : search} />
  </main>;
}
