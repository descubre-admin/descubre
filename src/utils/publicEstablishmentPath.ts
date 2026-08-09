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

export function getPublicServicePath(
  citySlug: string,
  serviceSlug: string,
): string {
  return `/${encodeURIComponent(citySlug)}/services/${encodeURIComponent(serviceSlug)}`;
}

export function getPublicNonAccommodationPath(
  citySlug: string,
  establishmentSlug: string,
  categorySlug: string,
): string {
  return categorySlug === "services"
    ? getPublicServicePath(citySlug, establishmentSlug)
    : getPublicBusinessPath(citySlug, establishmentSlug);
}

export function getPublicPathByCategory(
  citySlug: string,
  establishmentSlug: string,
  categorySlug: string,
): string {
  if (categorySlug === "accommodations") {
    return getPublicEstablishmentPath(citySlug, establishmentSlug);
  }

  return getPublicNonAccommodationPath(
    citySlug,
    establishmentSlug,
    categorySlug,
  );
}
