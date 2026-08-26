export type EstablishmentEditAccommodation = {
  pricePerNight: string | number | null;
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

export type EstablishmentEditData = {
  id: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  address: string | null;
  whatsapp: string | null;
  instagramUrl: string | null;
  rubricIds: string[];
  latitude: number | null;
  longitude: number | null;
  accommodationMode: "individual" | "complex";
  category: {
    name: string;
    slug: string;
  };
  accommodation: EstablishmentEditAccommodation | null;
};