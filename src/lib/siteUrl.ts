const DEFAULT_DEVELOPMENT_SITE_URL = "http://localhost:3000";
const DEFAULT_PRODUCTION_SITE_URL = "https://www.descubre.dev";

export function getSiteUrl(): URL {
  const defaultSiteUrl =
    process.env.NODE_ENV === "production"
      ? DEFAULT_PRODUCTION_SITE_URL
      : DEFAULT_DEVELOPMENT_SITE_URL;
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!configuredSiteUrl) {
    return new URL(defaultSiteUrl);
  }

  const siteUrl = new URL(configuredSiteUrl);
  if (!["http:", "https:"].includes(siteUrl.protocol)) {
    throw new Error("NEXT_PUBLIC_SITE_URL debe ser una URL HTTP o HTTPS absoluta.");
  }

  // Keep public SEO URLs on the custom domain if production still has the old Vercel URL.
  if (process.env.NODE_ENV === "production" && siteUrl.hostname.endsWith(".vercel.app")) {
    return new URL(DEFAULT_PRODUCTION_SITE_URL);
  }

  return new URL(siteUrl.origin);
}
