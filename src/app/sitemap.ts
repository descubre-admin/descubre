import type { MetadataRoute } from "next";

import { getActiveLocalities } from "@/services/localityService";
import { getSiteUrl } from "@/lib/siteUrl";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const routes = [
    "/",
    "/accommodations",
    "/businesses",
    "/services",
    "/reta/promotions",
    ...((await getActiveLocalities().catch(() => [])).flatMap(({ slug }) => [
      `/localidades/${encodeURIComponent(slug)}`,
      `/${encodeURIComponent(slug)}/promotions`,
    ])),
    "/pricing",
    "/como-funciona",
  ];

  return Array.from(new Set(routes)).map((route) => ({
    url: new URL(route, siteUrl).toString(),
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
