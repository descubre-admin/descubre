export function getPublicEstablishmentPath(
  citySlug: string,
  establishmentSlug: string,
): string {
  return `/${encodeURIComponent(citySlug)}/establishments/${encodeURIComponent(establishmentSlug)}`;
}

export function getPublicBusinessPath(
  citySlug: string,
  businessSlug: string,
): string {
  return `/${encodeURIComponent(citySlug)}/businesses/${encodeURIComponent(businessSlug)}`;
}
