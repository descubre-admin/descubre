import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const routes = [
    "/",
    "/accommodations",
    "/businesses",
    "/services",
    "/reta/promotions",
    "/pricing",
    "/como-funciona",
  ];

  return routes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
