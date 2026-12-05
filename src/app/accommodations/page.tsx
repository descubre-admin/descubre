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

  const accommodations = (await getPublishedAccommodations("reta")).map(
    (accommodation) =>
      accommodation.slug === "cabana-el-anhelo-c5199e3f"
        ? {
            ...accommodation,
            name: "Cabaña El Anhelo",
            coverImageUrl: "/accommodations/cabana-el-anhelo.webp",
            coverImageAlt: "Fachada de Cabaña El Anhelo",
          }
        : accommodation,
  );

  return (
    <main className="min-h-screen bg-background">
      <header className="mx-auto max-w-7xl px-4 pb-4 pt-7 sm:px-6 lg:px-8 lg:pb-0 lg:pt-9">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Alojamientos en Balneario Reta
        </h1>
      </header>
      <AccommodationExplorer
        accommodations={accommodations}
        initialSearch={initialSearch}
        requestBanner={
          <aside className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary/10 px-4 py-3 sm:px-5">
            <p className="text-sm font-semibold text-foreground">
              ¿Querés que te envíen opciones para tus fechas?
            </p>
            <TravelerRequestLinks subtle />
          </aside>
        }
      />
    </main>
  );
}
