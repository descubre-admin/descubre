import type { AccommodationListing } from "@/types/accommodationListing";

export type TravelerRequest = {
  id: string;
  city_slug: string;
  arrival: string;
  departure: string;
  guests: number;
  budget: number;
  has_pet: boolean;
};

export function travelDateLabel(date: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}

export function retaToday() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

const maxPriceDifferencePercent = 10;

export function getTravelerRequestMatch(listing: AccommodationListing, request: TravelerRequest) {
  if (listing.citySlug !== request.city_slug || !listing.isAvailable || (request.has_pet && !listing.allowsPets)) return null;

  const units = listing.units?.length ? listing.units : [listing];
  const eligible = units.filter((unit) =>
    unit.isAvailable && unit.capacity >= request.guests
    && !(unit.blockedPeriods ?? []).some((period) =>
      request.arrival <= period.endDate && request.departure >= period.startDate
    )
  );
  if (!eligible.length) return null;

  if (listing.currencyCode !== "ARS") return { kind: "compatible", nightly: null } as const;

  const nightly = eligible.reduce<number | null>((lowest, unit) => {
    const price = unit.pricePerNight;
    return price !== null && (lowest === null || price < lowest) ? price : lowest;
  }, null);
  if (nightly === null || nightly <= request.budget) return { kind: "compatible", nightly } as const;
  if (eligible.some((unit) => unit.pricePerNight === null)) return { kind: "compatible", nightly: null } as const;

  return nightly * 100 <= request.budget * (100 + maxPriceDifferencePercent)
    ? { kind: "flexible", nightly } as const
    : null;
}

export function matchesTravelerRequest(listing: AccommodationListing, request: TravelerRequest) {
  return getTravelerRequestMatch(listing, request) !== null;
}
