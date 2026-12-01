import type { Metadata } from "next";

import { DiscoverReta } from "@/components/home/DiscoverReta";
import { FeaturedAccommodations } from "@/components/home/FeaturedAccommodations";
import { FeaturedPromotions } from "@/components/home/FeaturedPromotions";
import { Hero } from "@/components/home/Hero";
import { HomeLocalHighlights } from "@/components/home/HomeLocalHighlights";
import { HomeTodayOffers } from "@/components/home/HomeTodayOffers";
import { InstallAppBanner } from "@/components/home/InstallAppBanner";
import { TravelerPushPrompt } from "@/components/home/TravelerPushPrompt";
import { BusinessCTA } from "@/components/shared/BusinessCTA";
import { getFeaturedAccommodations } from "@/services/homeService";
import { getPublicPromotions } from "@/services/promotionService";
import { findPublicTodayOffers } from "@/repositories/publicTodayOffersRepository";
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
    todayOffers,
  ] = await Promise.all([
    getFeaturedAccommodations(
      "reta",
      6,
    ),
    getPublicPromotions("reta", 6),
    getPublishedBusinesses("reta"),
    getPublishedServices("reta"),
    findPublicTodayOffers(),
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

      <FeaturedAccommodations
        accommodations={
          featuredAccommodations
        }
      />

      <HomeLocalHighlights
        businesses={featuredBusinesses}
        services={featuredServices}
      />

      <HomeTodayOffers offers={todayOffers.slice(0, 6)} />

      <FeaturedPromotions
        promotions={
          featuredPromotions
        }
        citySlug="reta"
      />

      <DiscoverReta />

      <InstallAppBanner />

      <BusinessCTA />

      <TravelerPushPrompt />
    </main>
  );
}