import type { Metadata } from "next";

import { AccommodationExplorer } from "@/components/accommodation/AccommodationExplorer";
import { getPublishedAccommodations } from "@/services/accommodationService";

export const metadata: Metadata = {
  title: "Alojamientos en Reta",
  description:
    "Encontrá casas, departamentos y cabañas para hospedarte en Reta.",
};

export const dynamic = "force-dynamic";

export default async function AccommodationsPage() {
  const accommodations =
    await getPublishedAccommodations("reta");

  return (
    <main className="min-h-screen bg-background">
      <AccommodationExplorer
        accommodations={accommodations}
      />
    </main>
  );
}