export type AccommodationListing = {
  id: string;
  slug: string;
  citySlug: string;
  name: string;
  description: string | null;
  whatsapp: string | null;
  pricePerNight: number | null;
  currencyCode: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  distanceToBeach: number | null;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
  coverImageUrl: string | null;
  coverImageAlt: string;
  amenities: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
};