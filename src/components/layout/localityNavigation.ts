export function isAccommodationListingPath(pathname: string) {
  return pathname === "/accommodations" || /^\/localidades\/[^/]+\/alojamientos\/?$/.test(pathname);
}

export function getNavigationLocality(pathname: string, requestLocality?: string | null) {
  if (pathname === "/como-funciona") {
    return requestLocality && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestLocality) ? requestLocality : undefined;
  }
  if (pathname.startsWith("/accommodations/request")) {
    if (requestLocality && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestLocality)) return requestLocality;
    return pathname === "/accommodations/request" ? "reta" : undefined;
  }
  const [, head, section] = pathname.split("/");
  if (head === "localidades") return section || undefined;
  if (["establishments", "businesses", "services", "promotions"].includes(section) && head !== "dashboard") return head;
  if (["accommodations", "businesses", "services", "search"].includes(head)) return "reta";
}

export function getLocalityNavHref(href: string, slug: string | undefined) {
  if (!slug) return href;
  if (href === "/como-funciona" || href === "/accommodations/request") {
    return href + "?" + new URLSearchParams({ localidad: slug });
  }
  if (slug === "reta") return href;
  const localPage = `/localidades/${encodeURIComponent(slug)}`;
  switch (href) {
    case "/reta/promotions": return `/${encodeURIComponent(slug)}/promotions`;
    case "/accommodations": return `${localPage}/alojamientos`;
    case "/businesses": return `${localPage}/negocios`;
    case "/services": return `${localPage}/servicios`;
    case "/search": return `${localPage}/buscar`;
    case "/": return localPage;
    default: return href;
  }
}

export function getLocalitySwitchHref(pathname: string, slug: string) {
  const [, head, , directory] = pathname.split("/");
  const localPage = `/localidades/${encodeURIComponent(slug)}`;
  if (isAccommodationListingPath(pathname)) return getLocalityNavHref("/accommodations", slug);
  if (pathname === "/search" || (head === "localidades" && directory === "buscar")) return getLocalityNavHref("/search", slug);
  if (/^\/[^/]+\/promotions\/?$/.test(pathname)) return getLocalityNavHref("/reta/promotions", slug);
  if (pathname === "/accommodations/request" || pathname === "/como-funciona") return getLocalityNavHref(pathname, slug);
  if (pathname === "/businesses" || (head === "localidades" && directory === "negocios")) {
    return slug === "reta" ? "/businesses" : `${localPage}/negocios`;
  }
  if (pathname === "/services" || (head === "localidades" && directory === "servicios")) {
    return slug === "reta" ? "/services" : `${localPage}/servicios`;
  }
  return localPage;
}
