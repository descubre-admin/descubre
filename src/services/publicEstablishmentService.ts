import {
  findPublicEstablishmentByCityAndSlug,
  findPublicEstablishmentsByIds,
  findPublishedBusinesses,
  type PublicEstablishment,
} from "@/repositories/publicEstablishmentRepository";

export async function getPublicEstablishmentByCityAndSlug(
  citySlug: string,
  slug: string,
): Promise<PublicEstablishment | null> {
  return findPublicEstablishmentByCityAndSlug(citySlug, slug);
}

export async function getPublicEstablishmentsByIds(
  establishmentIds: string[],
): Promise<PublicEstablishment[]> {
  return findPublicEstablishmentsByIds(
    establishmentIds,
  );
}

export async function getPublishedBusinesses(): Promise<
  PublicEstablishment[]
> {
  return findPublishedBusinesses();
}