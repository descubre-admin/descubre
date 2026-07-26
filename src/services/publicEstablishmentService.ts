import {
  findPublicEstablishmentBySlug,
  type PublicEstablishment,
} from "@/repositories/publicEstablishmentRepository";

export async function getPublicEstablishmentBySlug(
  slug: string,
): Promise<PublicEstablishment | null> {
  return findPublicEstablishmentBySlug(slug);
}