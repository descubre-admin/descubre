import { unstable_cache } from "next/cache";
import { findBusinessHoursByEstablishmentIds } from "@/repositories/businessHoursRepository";
import { createPublicClient } from "@/lib/supabase/public";
import {
  findPublicEstablishmentByCityAndSlug,
  findPublicEstablishmentsByIds,
  findPublishedBusinesses,
  findPublishedServices,
  type PublicEstablishment,
} from "@/repositories/publicEstablishmentRepository";

export async function getPublicEstablishmentByCityAndSlug(
  citySlug: string,
  slug: string,
): Promise<PublicEstablishment | null> {
  const establishment =
    await findPublicEstablishmentByCityAndSlug(citySlug, slug);

  if (!establishment) {
    return null;
  }

  const businessHours =
    establishment.categorySlug === "accommodations"
      ? []
      : await findBusinessHoursByEstablishmentIds([establishment.id]);

  const hydrated = { ...establishment, businessHours };
  if (establishment.categorySlug !== "services") return hydrated;
  return (await hydrateServiceDetails([hydrated]))[0] ?? hydrated;
}

export async function getPublicEstablishmentsByIds(
  establishmentIds: string[],
): Promise<PublicEstablishment[]> {
  const establishments = await findPublicEstablishmentsByIds(
    establishmentIds,
  );
  return hydrateBusinessHours(establishments);
}

const getCachedPublishedBusinesses = unstable_cache(
  async (citySlug: string): Promise<PublicEstablishment[]> => {
    const businesses = await findPublishedBusinesses(citySlug);
    return hydrateBusinessHours(businesses);
  },
  ["public-published-businesses"],
  {
    revalidate: 300,
    tags: ["public-content"],
  },
);

const getCachedPublishedServices = unstable_cache(
  async (citySlug: string): Promise<PublicEstablishment[]> => {
    const services = await findPublishedServices(citySlug);
    return hydrateServiceDetails(await hydrateBusinessHours(services));
  },
  ["public-published-services"],
  {
    revalidate: 300,
    tags: ["public-content"],
  },
);

export async function getPublishedBusinesses(
  citySlug: string,
): Promise<PublicEstablishment[]> {
  return getCachedPublishedBusinesses(citySlug);
}

export async function getPublishedServices(
  citySlug: string,
): Promise<PublicEstablishment[]> {
  return getCachedPublishedServices(citySlug);
}

async function hydrateBusinessHours(
  establishments: PublicEstablishment[],
): Promise<PublicEstablishment[]> {
  const businessIds = establishments
    .filter((item) => item.categorySlug !== "accommodations")
    .map((item) => item.id);

  const hours = await findBusinessHoursByEstablishmentIds(businessIds);

  return establishments.map((establishment) => ({
    ...establishment,
    businessHours: hours.filter(
      (period) => period.establishmentId === establishment.id,
    ),
  }));
}
async function hydrateServiceDetails(establishments: PublicEstablishment[]): Promise<PublicEstablishment[]> {
  const ids = establishments.filter((item) => item.categorySlug === "services").map((item) => item.id);
  if (!ids.length) return establishments;
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("service_details").select("establishment_id, service_category, coverage_area, service_mode, price_label, years_experience, specialties, features, emergency_service, available_today").in("establishment_id", ids);
  if (error) { console.error("Could not load service details:", error); return establishments; }
  const byId = new Map((data ?? []).map((row) => [row.establishment_id, row]));
  return establishments.map((item) => {
    const row = byId.get(item.id); if (!row) return { ...item, serviceDetails: null };
    return { ...item, serviceDetails: { serviceCategory: row.service_category, coverageArea: row.coverage_area, serviceMode: row.service_mode, priceLabel: row.price_label, yearsExperience: row.years_experience, specialties: row.specialties ?? [], features: row.features ?? [], emergencyService: row.emergency_service, availableToday: row.available_today } };
  });
}
