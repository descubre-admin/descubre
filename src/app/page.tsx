import type { Metadata } from "next";

import { DiscoverReta } from "@/components/home/DiscoverReta";
import { DiscoveryCategories } from "@/components/home/DiscoveryCategories";
import { FeaturedAccommodations } from "@/components/home/FeaturedAccommodations";
import { Hero } from "@/components/home/Hero";
import { BusinessCTA } from "@/components/shared/BusinessCTA";
import { getFeaturedAccommodations } from "@/services/homeService";

export const metadata: Metadata = {
  title: "Descubrí Balneario Reta",
  description:
    "Encontrá alojamientos, comercios, gastronomía, promociones y experiencias para disfrutar Balneario Reta.",
};

export default async function HomePage() {
  const featuredAccommodations =
    await getFeaturedAccommodations("reta", 6);

  return (
    <main className="min-h-screen bg-background">
      <Hero />

      <DiscoveryCategories />

      <FeaturedAccommodations
        accommodations={featuredAccommodations}
      />

      <DiscoverReta />

      <BusinessCTA />
    </main>
  );
}