"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, Trash2 } from "lucide-react";

import {
  createAccommodationMarkerIcon,
  loadLeaflet,
  type LeafletMapInstance,
  type LeafletMarkerInstance,
} from "@/lib/leaflet";
import {
  getTomTomApiKey,
  getTomTomRasterTileUrl,
  syncTomTomTileLayerWithTheme,
} from "@/lib/tomtom";

const RETA_CENTER: [number, number] = [-38.8945, -60.3478];
const RETA_ZOOM = 15;

type EstablishmentLocationPickerProps = {
  initialLatitude: number | null;
  initialLongitude: number | null;
  kind?: "accommodation" | "business";
};

export function EstablishmentLocationPicker({
  initialLatitude,
  initialLongitude,
  kind = "business",
}: EstablishmentLocationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const markerRef = useRef<LeafletMarkerInstance | null>(null);
  const [latitude, setLatitude] = useState<number | null>(initialLatitude);
  const [longitude, setLongitude] = useState<number | null>(initialLongitude);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stopThemeSync: (() => void) | null = null;

    async function initializeMap() {
      if (!containerRef.current || mapRef.current) {
        return;
      }

      try {
        const tomTomApiKey = getTomTomApiKey();

        if (!tomTomApiKey) {
          throw new Error("Missing NEXT_PUBLIC_TOMTOM_API_KEY.");
        }

        const leaflet = await loadLeaflet();

        if (cancelled || !containerRef.current) {
          return;
        }

        const hasLocation =
          initialLatitude !== null &&
          initialLongitude !== null;
        const center: [number, number] = hasLocation
          ? [initialLatitude, initialLongitude]
          : RETA_CENTER;

        const map = leaflet
          .map(containerRef.current, { scrollWheelZoom: false })
          .setView(center, RETA_ZOOM);

        const tileLayer = leaflet
          .tileLayer(getTomTomRasterTileUrl(tomTomApiKey), {
            attribution: "&copy; TomTom",
            maxZoom: 22,
          })
          .addTo(map);

        stopThemeSync = syncTomTomTileLayerWithTheme(tileLayer, tomTomApiKey);

        const setMarker = (nextLatitude: number, nextLongitude: number) => {
          setLatitude(nextLatitude);
          setLongitude(nextLongitude);

          if (markerRef.current) {
            markerRef.current.setLatLng([nextLatitude, nextLongitude]);
            return;
          }

          const markerIcon =
            kind === "accommodation"
              ? createAccommodationMarkerIcon(leaflet)
              : leaflet.divIcon({
                  className: "",
                  html: `
                    <div style="
                      width:44px;
                      height:44px;
                      border-radius:9999px;
                      background:#0D2B45;
                      color:white;
                      display:flex;
                      align-items:center;
                      justify-content:center;
                      border:3px solid white;
                      box-shadow:0 8px 20px rgba(13,43,69,.28);
                      font-size:20px;
                      line-height:1;
                    " aria-hidden="true">🏪</div>
                  `,
                  iconSize: [44, 44],
                  iconAnchor: [22, 22],
                });

          const marker = leaflet.marker(
            [nextLatitude, nextLongitude],
            {
              draggable: true,
              icon: markerIcon,
            },
          );

          marker.on("dragend", (event) => {
            const position = event.target.getLatLng();
            setLatitude(position.lat);
            setLongitude(position.lng);
          });

          marker.addTo(map);
          markerRef.current = marker;
        };

        if (hasLocation) {
          setMarker(initialLatitude, initialLongitude);
        }

        map.on("click", (event) => {
          setMarker(event.latlng.lat, event.latlng.lng);
        });

        mapRef.current = map;
      } catch (error) {
        console.error("Could not initialize location picker:", error);
        setLoadError(true);
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      markerRef.current?.remove();
      markerRef.current = null;
      stopThemeSync?.();
      mapRef.current?.off();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [initialLatitude, initialLongitude, kind]);

  function clearLocation(): void {
    markerRef.current?.remove();
    markerRef.current = null;
    setLatitude(null);
    setLongitude(null);
    mapRef.current?.setView(RETA_CENTER, RETA_ZOOM);
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <MapPin className="size-4 text-primary" aria-hidden />
            Ubicación exacta en el mapa
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Hacé clic sobre el mapa para marcar la ubicación exacta. Podés arrastrar el marcador para ajustarla.
          </p>
        </div>

        {latitude !== null && longitude !== null && (
          <button
            type="button"
            onClick={clearLocation}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <Trash2 className="size-4" aria-hidden />
            Quitar ubicación
          </button>
        )}
      </div>

      <input type="hidden" name="latitude" value={latitude ?? ""} />
      <input type="hidden" name="longitude" value={longitude ?? ""} />

      {loadError ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No pudimos cargar TomTom Maps. Revisá NEXT_PUBLIC_TOMTOM_API_KEY y volvé a intentar.
        </div>
      ) : (
        <div
          ref={containerRef}
          className="mt-4 h-[340px] overflow-hidden rounded-2xl border border-border bg-background"
          aria-label="Mapa para seleccionar la ubicación del establecimiento"
        />
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <LocateFixed className="size-3.5" aria-hidden />
          Centro inicial: Balneario Reta
        </span>
        {latitude !== null && longitude !== null && (
          <span>
            Coordenadas: {latitude.toFixed(6)}, {longitude.toFixed(6)}
          </span>
        )}
      </div>
    </div>
  );
}
