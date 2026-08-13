import type { Metadata } from "next";

import { AccommodationExplorer } from "@/components/accommodation/AccommodationExplorer";
import { getPublishedAccommodations } from "@/services/accommodationService";

export const metadata: Metadata = {
  title: "Mapa de alojamientos en Reta",
  description:
    "Explorá en el mapa los alojamientos publicados en Balneario Reta.",
  robots: {
    index: false,
    follow: true,
  },
};

export const dynamic = "force-dynamic";

export default async function AccommodationsMapPage() {
  const accommodations = await getPublishedAccommodations("reta");

  return (
    <main className="min-h-screen bg-background">
      <AccommodationExplorer
        accommodations={accommodations}
        initialView="map"
      />
    </main>
  );
}
