export type AccommodationCardData = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  cityName?: string;
  pricePerNight: number | null;
  currencyCode: string;
  capacity: number;
  bedrooms: number;
  distanceToBeach: number | null;
  hasGarage?: boolean;
  allowsPets?: boolean;
  isAvailable: boolean;
};