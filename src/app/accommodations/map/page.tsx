import type { Metadata } from "next";

import { AccommodationMap } from "@/components/maps/AccommodationMap";
import { getPublishedAccommodations } from "@/services/accommodationService";

export const metadata: Metadata = {
  title: "Mapa de alojamientos en Reta",
  description:
    "Explorá en el mapa los alojamientos publicados en Balneario Reta.",
};

export const dynamic = "force-dynamic";

export default async function AccommodationsMapPage() {
  const accommodations = await getPublishedAccommodations("reta");

  return (
    <main className="min-h-screen bg-background">
      <AccommodationMap accommodations={accommodations} />
    </main>
  );
}
