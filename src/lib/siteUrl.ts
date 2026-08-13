const DEFAULT_DEVELOPMENT_SITE_URL = "http://localhost:3000";

export function getSiteUrl(): URL {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configuredSiteUrl) {
    return new URL(configuredSiteUrl);
  }

  return new URL(DEFAULT_DEVELOPMENT_SITE_URL);
}
