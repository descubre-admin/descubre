const TOMTOM_MAP_BASE_URL = "https://api.tomtom.com/map/1/tile";

export function getTomTomApiKey(): string | null {
  const apiKey = process.env.NEXT_PUBLIC_TOMTOM_API_KEY?.trim();
  return apiKey ? apiKey : null;
}

export function getTomTomRasterTileUrl(apiKey: string): string {
  const encodedKey = encodeURIComponent(apiKey);

  return `${TOMTOM_MAP_BASE_URL}/basic/main/{z}/{x}/{y}.png?tileSize=256&language=es-ES&view=Unified&key=${encodedKey}`;
}
