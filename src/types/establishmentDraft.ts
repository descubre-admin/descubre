export type AccommodationDraftData = {
  pricePerNight: number | null;
  capacity: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  minimumNights: number | null;
  distanceToBeachMeters: number | null;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
  amenityIds: string[];
};

export type CreateEstablishmentDraftData = {
  name: string;
  slug: string;
  cityId: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  address: string;
  whatsapp: string;
  instagramUrl: string;
  rubricIds: string[];
  latitude: number | null;
  longitude: number | null;
  accommodation: AccommodationDraftData;
};

export type UpdateEstablishmentDraftData = {
  establishmentId: string;
  name: string;
  shortDescription: string;
  description: string;
  address: string;
  whatsapp: string;
  instagramUrl: string;
  rubricIds: string[];
  latitude: number | null;
  longitude: number | null;
  accommodation: AccommodationDraftData;
};