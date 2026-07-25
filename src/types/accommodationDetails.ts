export type AccommodationDetails = {
  pricePerNight: number | null;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  distanceToBeachMeters: number | null;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
};