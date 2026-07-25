import { findEstablishmentImages } from "@/repositories/establishmentImageRepository";

export async function getEstablishmentImages(
  establishmentId: string,
) {
  return findEstablishmentImages(
    establishmentId,
  );
}