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
import { getSiteUrl } from "@/lib/siteUrl";
import { getFeaturedAccommodations } from "@/services/homeService";
import { getPublicPromotions } from "@/services/promotionService";
import { findPublicTodayOffers } from "@/repositories/publicTodayOffersRepository";
import {
  getPublishedBusinesses,
  getPublishedServices,
} from "@/services/publicEstablishmentService";

const title = "Alojamientos en Balneario Reta | Descubre";
const description =
  "Encontrá casas, cabañas y departamentos en Balneario Reta. Explorá el mapa y consultá disponibilidad directamente con los alojamientos.";
const heroImage = "/images/reta-hero.jpg";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
    locale: "es_AR",
    siteName: "Descubre",
    images: [heroImage],
  },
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

  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Descubre",
        url: siteUrl.href,
      },
      {
        "@type": "WebPage",
        url: siteUrl.href,
        primaryImageOfPage: {
          "@type": "ImageObject",
          contentUrl: new URL(heroImage, siteUrl).href,
        },
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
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