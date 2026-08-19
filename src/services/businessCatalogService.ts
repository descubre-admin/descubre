import {
  findManagedBusinessCatalogItems,
  findPublicBusinessCatalogItems,
} from "@/repositories/businessCatalogRepository";

export async function getPublicBusinessCatalog(establishmentId: string) {
  return findPublicBusinessCatalogItems(establishmentId);
}

export async function getManagedBusinessCatalog(establishmentId: string) {
  return findManagedBusinessCatalogItems(establishmentId);
}
