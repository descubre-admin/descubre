import {
  findPublicEstablishmentBySlug,
  findPublicEstablishmentsByIds,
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