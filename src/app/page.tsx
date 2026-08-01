import type { Metadata } from "next";

import { DiscoverReta } from "@/components/home/DiscoverReta";
import { DiscoveryCategories } from "@/components/home/DiscoveryCategories";
import { FeaturedAccommodations } from "@/components/home/FeaturedAccommodations";
import { FeaturedPromotions } from "@/components/home/FeaturedPromotions";
import { Hero } from "@/components/home/Hero";
import { BusinessCTA } from "@/components/shared/BusinessCTA";
import { getFeaturedAccommodations } from "@/services/homeService";
import { getPublicPromotions } from "@/services/promotionService";

export const metadata: Metadata = {
  title: "Descubrí Balneario Reta",
  description:
    "Encontrá alojamientos, comercios, gastronomía, promociones y experiencias para disfrutar Balneario Reta.",
};

export default async function HomePage() {
  const [
    featuredAccommodations,
    publicPromotions,
  ] = await Promise.all([
    getFeaturedAccommodations(
      "reta",
      6,
    ),
    getPublicPromotions(),
  ]);

  const featuredPromotions =
    publicPromotions
      .filter(
        (promotion) =>
          promotion.citySlug ===
          "reta",
      )
      .slice(0, 6);

  return (
    <main className="min-h-screen bg-background">
      <Hero />

      <DiscoveryCategories />

      <FeaturedPromotions
        promotions={
          featuredPromotions
        }
        citySlug="reta"
      />

      <FeaturedAccommodations
        accommodations={
          featuredAccommodations
        }
      />

      <DiscoverReta />

      <BusinessCTA />
    </main>
  );
}