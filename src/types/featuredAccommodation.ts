export type FeaturedAccommodation = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cityName: string;
  citySlug: string;
  pricePerNight: number | null;
  currencyCode: string;
  capacity: number;
  bedrooms: number;
  distanceToBeach: number | null;
  coverImageUrl: string | null;
};