import { DiscoveryCategories } from "@/components/home/DiscoveryCategories";
import { FeaturedAccommodations } from "@/components/home/FeaturedAccommodations";
import { Hero } from "@/components/home/Hero";
import { getFeaturedAccommodations } from "@/services/homeService";
import { DiscoverReta } from "@/components/home/DiscoverReta";
import { BusinessCTA } from "@/components/shared/BusinessCTA";

export default async function HomePage() {
  const featuredAccommodations =
    await getFeaturedAccommodations("reta", 6);

  return (
    <div className="min-h-screen bg-[#F7F3EA]">
      <Hero />

      <FeaturedAccommodations
        accommodations={featuredAccommodations}
      />

      <DiscoveryCategories />
      <DiscoverReta />
      <BusinessCTA />
    </div>
  );
}