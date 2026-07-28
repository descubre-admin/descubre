import {
  findPublicEstablishmentBySlug,
  findPublicEstablishmentsByIds,
  findPublishedBusinesses,
  type PublicEstablishment,
} from "@/repositories/publicEstablishmentRepository";

export async function getPublicEstablishmentBySlug(
  slug: string,
): Promise<PublicEstablishment | null> {
  return findPublicEstablishmentBySlug(slug);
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