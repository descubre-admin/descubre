import {
  findActiveCategories,
  findActiveCities,
  findActiveCityBySlug,
} from "@/repositories/catalogRepository";

import type { SelectOption } from "@/types/selectOption";

export type EstablishmentFormOptions = {
  cities: SelectOption[];
  categories: SelectOption[];
};

type CatalogServiceErrorCode =
  "LOAD_CATALOG_OPTIONS_FAILED";

export class CatalogServiceError extends Error {
  constructor(
    public readonly code: CatalogServiceErrorCode,
    message: string,
  ) {
    super(message);

    this.name = "CatalogServiceError";
  }
}

export async function getEstablishmentFormOptions(): Promise<EstablishmentFormOptions> {
  try {
    const [cities, categories] =
      await Promise.all([
        findActiveCities(),
        findActiveCategories(),
      ]);

    return {
      cities,
      categories,
    };
  } catch (error) {
    console.error(
      "Could not load establishment form options:",
      error,
    );

    throw new CatalogServiceError(
      "LOAD_CATALOG_OPTIONS_FAILED",
      "No pudimos cargar las opciones del formulario.",
    );
  }
}

export async function getActiveCityBySlug(
  citySlug: string,
): Promise<SelectOption | null> {
  try {
    return await findActiveCityBySlug(
      citySlug,
    );
  } catch (error) {
    console.error(
      "Could not load active city:",
      error,
    );

    throw new CatalogServiceError(
      "LOAD_CATALOG_OPTIONS_FAILED",
      "No pudimos cargar la ciudad.",
    );
  }
}