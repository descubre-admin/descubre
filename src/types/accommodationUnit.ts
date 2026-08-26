export type AccommodationMode = "individual" | "complex";
export type AccommodationUnitType = "cabin" | "apartment" | "house" | "room" | "other";

export type AccommodationUnit = {
  id: string;
  establishmentId: string;
  name: string;
  unitType: AccommodationUnitType;
  description: string | null;
  pricePerNight: number | null;
  currencyCode: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  minimumNights: number;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
  displayOrder: number;
};

export const ACCOMMODATION_UNIT_TYPE_LABELS: Record<AccommodationUnitType, string> = {
  cabin: "Cabaña",
  apartment: "Departamento",
  house: "Casa",
  room: "Habitación",
  other: "Otra unidad",
};
