import type { Metadata } from "next";

import { DiscoverReta } from "@/components/home/DiscoverReta";
import { DiscoveryCategories } from "@/components/home/DiscoveryCategories";
import { FeaturedAccommodations } from "@/components/home/FeaturedAccommodations";
import { FeaturedBusinesses } from "@/components/home/FeaturedBusinesses";
import { FeaturedPromotions } from "@/components/home/FeaturedPromotions";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { Hero } from "@/components/home/Hero";
import { InstallAppBanner } from "@/components/home/InstallAppBanner";
import { BusinessCTA } from "@/components/shared/BusinessCTA";
import { getFeaturedAccommodations } from "@/services/homeService";
import { getPublicPromotions } from "@/services/promotionService";
import {
  getPublishedBusinesses,
  getPublishedServices,
} from "@/services/publicEstablishmentService";

export const metadata: Metadata = {
  title: "Descubrí Balneario Reta",
  description:
    "Encontrá alojamientos, negocios, servicios y promociones para disfrutar Balneario Reta.",
};

export default async function HomePage() {
  const [
    featuredAccommodations,
    publicPromotions,
    publishedBusinesses,
    publishedServices,
  ] = await Promise.all([
    getFeaturedAccommodations(
      "reta",
      6,
    ),
    getPublicPromotions("reta", 6),
    getPublishedBusinesses("reta"),
    getPublishedServices("reta"),
  ]);

  const featuredPromotions =
    publicPromotions.slice(0, 6);

  const featuredBusinesses =
    publishedBusinesses.slice(0, 3);

  const featuredServices =
    publishedServices.slice(0, 3);

  return (
    <main className="min-h-screen bg-background">
      <Hero />

      <DiscoveryCategories />

      <InstallAppBanner />

      <FeaturedAccommodations
        accommodations={
          featuredAccommodations
        }
      />

      <FeaturedBusinesses
        businesses={featuredBusinesses}
      />

      <FeaturedServices
        services={featuredServices}
      />

      <FeaturedPromotions
        promotions={
          featuredPromotions
        }
        citySlug="reta"
      />

      <DiscoverReta />

      <BusinessCTA />
    </main>
  );
}