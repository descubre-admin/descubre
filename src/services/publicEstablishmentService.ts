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

  const withHours = { ...establishment, businessHours };
  const withServiceDetails =
    establishment.categorySlug === "services"
      ? (await hydrateServiceDetails([withHours]))[0] ?? withHours
      : withHours;

  return (await hydrateRubrics([withServiceDetails]))[0] ?? withServiceDetails;
}

export async function getPublicEstablishmentsByIds(
  establishmentIds: string[],
): Promise<PublicEstablishment[]> {
  const establishments = await findPublicEstablishmentsByIds(
    establishmentIds,
  );
  return hydrateRubrics(await hydrateBusinessHours(establishments));
}

const getCachedPublishedBusinesses = unstable_cache(
  async (citySlug: string): Promise<PublicEstablishment[]> => {
    const businesses = await findPublishedBusinesses(citySlug);
    return hydrateRubrics(await hydrateBusinessHours(businesses));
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
    return hydrateRubrics(
      await hydrateServiceDetails(await hydrateBusinessHours(services)),
    );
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
type PublicRubricLinkRow = {
  establishment_id: string;
  establishment_rubrics: {
    id: string;
    name: string;
    slug: string;
  };
};

async function hydrateRubrics(
  establishments: PublicEstablishment[],
): Promise<PublicEstablishment[]> {
  if (establishments.length === 0) {
    return establishments;
  }

  const supabase = createPublicClient();
  const ids = establishments.map((item) => item.id);

  const { data, error } = await supabase
    .from("establishment_rubric_links")
    .select(`
      establishment_id,
      establishment_rubrics!inner (
        id,
        name,
        slug
      )
    `)
    .in("establishment_id", ids)
    .eq("establishment_rubrics.is_active", true)
    .overrideTypes<PublicRubricLinkRow[], { merge: false }>();

  if (error) {
    console.error("Could not load public rubrics:", error);
    return establishments;
  }

  const rubricsByEstablishment = new Map<
    string,
    PublicEstablishment["rubrics"]
  >();

  for (const row of data ?? []) {
    const current = rubricsByEstablishment.get(row.establishment_id) ?? [];
    current.push({
      id: row.establishment_rubrics.id,
      name: row.establishment_rubrics.name,
      slug: row.establishment_rubrics.slug,
    });
    rubricsByEstablishment.set(row.establishment_id, current);
  }

  return establishments.map((item) => ({
    ...item,
    rubrics: rubricsByEstablishment.get(item.id) ?? [],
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
