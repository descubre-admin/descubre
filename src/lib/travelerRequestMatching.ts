import type { AccommodationListing } from "@/types/accommodationListing";

export type TravelerRequest = {
  id: string;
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

export function matchesTravelerRequest(listing: AccommodationListing, request: TravelerRequest) {
  if (!listing.isAvailable || (request.has_pet && !listing.allowsPets)) return false;
  function fits(capacity: number, nightly: number | null, periods: Array<{ startDate: string; endDate: string }>) {
    return capacity >= request.guests
      && (listing.currencyCode !== "ARS" || nightly === null || nightly <= request.budget)
      && !periods.some((period) => request.arrival <= period.endDate && request.departure >= period.startDate);
  }
  return listing.units?.length
    ? listing.units.some((unit) => unit.isAvailable && fits(unit.capacity, unit.pricePerNight, unit.blockedPeriods))
    : fits(listing.capacity, listing.pricePerNight, listing.blockedPeriods ?? []);
}
