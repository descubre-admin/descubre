export type Accommodation = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  pricePerNight: number;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  distanceToBeach: number;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
  whatsapp: string;
  minimumNights: number;
  amenityIds: string[];
};