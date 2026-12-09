import { AccommodationCard } from "@/components/accommodation/AccommodationCard";

import type { FeaturedAccommodation } from "@/types/featuredAccommodation";
import type { AccommodationListing } from "@/types/accommodationListing";

type FeaturedAccommodationCardProps = {
  accommodation: FeaturedAccommodation;
};

export function FeaturedAccommodationCard({
  accommodation,
}: FeaturedAccommodationCardProps) {
  const listing: AccommodationListing = {
    id: accommodation.id,
    slug: accommodation.slug,
    citySlug: accommodation.citySlug,
    name: accommodation.name,
    description: accommodation.description,
    address: null,
    latitude: null,
    longitude: null,
    whatsapp: accommodation.whatsapp,
    pricePerNight: accommodation.pricePerNight,
    currencyCode: accommodation.currencyCode,
    capacity: accommodation.capacity,
    bedrooms: accommodation.bedrooms,
    bathrooms: accommodation.bathrooms,
    distanceToBeach: accommodation.distanceToBeach,
    hasGarage: accommodation.hasGarage,
    allowsPets: accommodation.allowsPets,
    isAvailable: accommodation.isAvailable,
    blockedPeriods: accommodation.blockedPeriods,
    coverImageUrl: accommodation.coverImageUrl,
    coverImageAlt: accommodation.coverImageAlt,
    amenities: [],
  };

  return (
    <AccommodationCard accommodation={listing} />
  );
}