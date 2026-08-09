export const BETA_ENABLED_ESTABLISHMENT_CATEGORY_SLUGS =
  ["accommodations", "businesses", "services"] as const;

export type BetaEnabledEstablishmentCategorySlug =
  (typeof BETA_ENABLED_ESTABLISHMENT_CATEGORY_SLUGS)[number];

export function isEstablishmentCategoryEnabledInBeta(
  categorySlug: string,
): boolean {
  return BETA_ENABLED_ESTABLISHMENT_CATEGORY_SLUGS.includes(
    categorySlug as BetaEnabledEstablishmentCategorySlug,
  );
}
