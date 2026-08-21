"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, Trash2 } from "lucide-react";

import {
  DESCUBRE_GOOGLE_MAP_ID,
  loadGoogleMaps,
  syncGoogleMapWithTheme,
  type GoogleMapInstance,
  type GoogleAdvancedMarkerInstance,
  type GoogleMapsListener,
} from "@/lib/googleMaps";

const RETA_CENTER = { lat: -38.8945, lng: -60.3478 };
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
  const mapRef = useRef<GoogleMapInstance | null>(null);
  const markerRef = useRef<GoogleAdvancedMarkerInstance | null>(null);
  const listenersRef = useRef<GoogleMapsListener[]>([]);
  const [latitude, setLatitude] = useState<number | null>(initialLatitude);
  const [longitude, setLongitude] = useState<number | null>(initialLongitude);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stopThemeSync: (() => void) | null = null;

    async function initializeMap() {
      if (!containerRef.current || mapRef.current) return;

      try {
        const googleMaps = await loadGoogleMaps();
        if (cancelled || !containerRef.current) return;

        const hasLocation = initialLatitude !== null && initialLongitude !== null;
        const center = hasLocation
          ? { lat: initialLatitude, lng: initialLongitude }
          : RETA_CENTER;

        const map = new googleMaps.Map(containerRef.current, {
          center,
          zoom: RETA_ZOOM,
          mapTypeId: googleMaps.MapTypeId.ROADMAP,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: true,
          zoomControl: true,
          scrollwheel: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
          mapId: DESCUBRE_GOOGLE_MAP_ID,
        });

        stopThemeSync = syncGoogleMapWithTheme(map);

        const setMarker = (nextLatitude: number, nextLongitude: number) => {
          const position = { lat: nextLatitude, lng: nextLongitude };
          setLatitude(nextLatitude);
          setLongitude(nextLongitude);

          if (markerRef.current) {
            markerRef.current.position = position;
            return;
          }

          const marker = new googleMaps.AdvancedMarkerElement({
            position,
            map,
            gmpDraggable: true,
            title: "Ubicación seleccionada",
          });

          const dragListener = marker.addListener("dragend", (event) => {
            if (!event.latLng) return;
            setLatitude(event.latLng.lat());
            setLongitude(event.latLng.lng());
          });

          listenersRef.current.push(dragListener);
          markerRef.current = marker;
        };

        if (hasLocation) setMarker(initialLatitude, initialLongitude);

        listenersRef.current.push(
          map.addListener("click", (event) => {
            if (!event.latLng) return;
            setMarker(event.latLng.lat(), event.latLng.lng());
          }),
        );

        mapRef.current = map;
      } catch (error) {
        console.error("Could not initialize Google Maps location picker:", error);
        if (!cancelled) setLoadError(true);
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      for (const listener of listenersRef.current) listener.remove();
      listenersRef.current = [];
      if (markerRef.current) markerRef.current.map = null;
      markerRef.current = null;
      stopThemeSync?.();
      mapRef.current = null;
    };
  }, [initialLatitude, initialLongitude, kind]);

  function clearLocation(): void {
    if (markerRef.current) markerRef.current.map = null;
    markerRef.current = null;
    setLatitude(null);
    setLongitude(null);
    mapRef.current?.setCenter(RETA_CENTER);
    mapRef.current?.setZoom(RETA_ZOOM);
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
          No pudimos cargar Google Maps. Revisá NEXT_PUBLIC_GOOGLE_MAPS_API_KEY y volvé a intentar.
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
          <span>Coordenadas: {latitude.toFixed(6)}, {longitude.toFixed(6)}</span>
        )}
      </div>
    </div>
  );
}
