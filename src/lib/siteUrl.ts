const DEFAULT_DEVELOPMENT_SITE_URL = "http://localhost:3000";

export function getSiteUrl(): URL {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configuredSiteUrl) {
    try {
      return new URL(configuredSiteUrl);
    } catch {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL debe ser una URL absoluta válida, por ejemplo https://descubrereta.com.ar.",
      );
    }
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Falta NEXT_PUBLIC_SITE_URL. Configurala antes de generar o desplegar la versión de producción.",
    );
  }

  return new URL(DEFAULT_DEVELOPMENT_SITE_URL);
}
