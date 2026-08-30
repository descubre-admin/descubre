export type AccommodationListing = {
  id: string;
  slug: string;
  citySlug: string;
  name: string;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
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
  unitCount?: number;
  maxUnitCapacity?: number | null;
  minUnitPricePerNight?: number | null;
  blockedPeriods?: Array<{
    startDate: string;
    endDate: string;
  }>;
  units?: Array<{
    id: string;
    capacity: number;
    pricePerNight: number | null;
    isAvailable: boolean;
    blockedPeriods: Array<{
      startDate: string;
      endDate: string;
    }>;
  }>;
  coverImageUrl: string | null;
  coverImageAlt: string;
  galleryImages?: Array<{
    url: string;
    alt: string;
  }>;
  amenities: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
};