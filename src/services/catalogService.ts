import {
  findActiveCategories,
  findActiveCities,
} from "@/repositories/catalogRepository";

export async function getEstablishmentFormOptions() {
  const [cities, categories] = await Promise.all([
    findActiveCities(),
    findActiveCategories(),
  ]);

  return {
    cities,
    categories,
  };
}