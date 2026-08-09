import { findBusinessHoursByEstablishmentIds } from "@/repositories/businessHoursRepository";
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

  return {
    ...establishment,
    businessHours,
  };
}

export async function getPublicEstablishmentsByIds(
  establishmentIds: string[],
): Promise<PublicEstablishment[]> {
  const establishments = await findPublicEstablishmentsByIds(
    establishmentIds,
  );
  return hydrateBusinessHours(establishments);
}

export async function getPublishedBusinesses(): Promise<
  PublicEstablishment[]
> {
  const businesses = await findPublishedBusinesses();
  return hydrateBusinessHours(businesses);
}

export async function getPublishedServices(): Promise<
  PublicEstablishment[]
> {
  const services = await findPublishedServices();
  return hydrateBusinessHours(services);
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