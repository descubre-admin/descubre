import type { Metadata } from "next";
import { TravelerRequestLinks } from "@/components/accommodation/TravelerRequestLinks";

import { AccommodationExplorer } from "@/components/accommodation/AccommodationExplorer";
import { getPublishedAccommodations } from "@/services/accommodationService";

export const metadata: Metadata = {
  title: "Alojamientos en Reta",
  description:
    "Encontrá casas, departamentos y cabañas para hospedarte en Reta.",
};

export const dynamic = "force-dynamic";

type AccommodationsPageProps = {
  searchParams: Promise<{
    search?: string | string[];
  }>;
};

export default async function AccommodationsPage({
  searchParams,
}: AccommodationsPageProps) {
  const params = await searchParams;
  const initialSearch = Array.isArray(params.search)
    ? params.search[0] ?? ""
    : params.search ?? "";

  const accommodations =
    await getPublishedAccommodations("reta");

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">¿Querés recibir opciones para tu viaje?</p>
        <TravelerRequestLinks />
      </div>
      <AccommodationExplorer
        accommodations={accommodations}
        initialSearch={initialSearch}
      />
    </main>
  );
}
