import { AccommodationPromotionCard } from "@/components/promotions/cards/AccommodationPromotionCard";
import { BusinessPromotionCard } from "@/components/promotions/cards/BusinessPromotionCard";
import { DefaultPromotionCard } from "@/components/promotions/cards/DefaultPromotionCard";
import { GastronomyPromotionCard } from "@/components/promotions/cards/GastronomyPromotionCard";
import type { PublicPromotionListing } from "@/types/promotion";

type PublicPromotionCardProps = {
  promotion: PublicPromotionListing;
};

export function PublicPromotionCard({
  promotion,
}: PublicPromotionCardProps) {
  switch (promotion.categorySlug) {
    case "gastronomy":
      return (
        <GastronomyPromotionCard
          promotion={promotion}
        />
      );

    case "accommodations":
      return (
        <AccommodationPromotionCard
          promotion={promotion}
        />
      );

    case "businesses":
      return (
        <BusinessPromotionCard
          promotion={promotion}
        />
      );

    default:
      return (
        <DefaultPromotionCard
          promotion={promotion}
        />
      );
  }
}