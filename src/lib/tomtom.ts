import type { LeafletTileLayerInstance } from "@/lib/leaflet";

const TOMTOM_MAP_BASE_URL = "https://api.tomtom.com/map/1/tile";

type TomTomMapStyle = "main" | "night";

export function getTomTomApiKey(): string | null {
  const apiKey = process.env.NEXT_PUBLIC_TOMTOM_API_KEY?.trim();
  return apiKey ? apiKey : null;
}

function getCurrentMapStyle(): TomTomMapStyle {
  if (typeof document === "undefined") return "main";
  return document.documentElement.classList.contains("dark") ? "night" : "main";
}

export function getTomTomRasterTileUrl(
  apiKey: string,
  style: TomTomMapStyle = getCurrentMapStyle(),
): string {
  const encodedKey = encodeURIComponent(apiKey);

  return `${TOMTOM_MAP_BASE_URL}/basic/${style}/{z}/{x}/{y}.png?tileSize=256&language=es-ES&view=Unified&key=${encodedKey}`;
}

/**
 * Mantiene una capa raster de TomTom sincronizada con el tema de Descubre.
 * Observa la clase `dark` del elemento html para funcionar también si el tema
 * cambia desde cualquier botón o durante la carga inicial.
 */
export function syncTomTomTileLayerWithTheme(
  tileLayer: LeafletTileLayerInstance,
  apiKey: string,
): () => void {
  if (typeof document === "undefined") return () => undefined;

  let currentStyle = getCurrentMapStyle();

  const update = () => {
    const nextStyle = getCurrentMapStyle();
    if (nextStyle === currentStyle) return;
    currentStyle = nextStyle;
    tileLayer.setUrl(getTomTomRasterTileUrl(apiKey, nextStyle));
  };

  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  return () => observer.disconnect();
}
