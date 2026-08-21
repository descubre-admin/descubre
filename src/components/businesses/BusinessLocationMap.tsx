"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

import {
  DESCUBRE_GOOGLE_MAP_ID,
  loadGoogleMaps,
  syncGoogleMapWithTheme,
  type GoogleInfoWindowInstance,
  type GoogleMapInstance,
  type GoogleAdvancedMarkerInstance,
  type GoogleMapsListener,
} from "@/lib/googleMaps";

type BusinessLocationMapProps = {
  latitude: number;
  longitude: number;
  name: string;
};

export function BusinessLocationMap({
  latitude,
  longitude,
  name,
}: BusinessLocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GoogleMapInstance | null>(null);
  const markerRef = useRef<GoogleAdvancedMarkerInstance | null>(null);
  const infoWindowRef = useRef<GoogleInfoWindowInstance | null>(null);
  const listenersRef = useRef<GoogleMapsListener[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stopThemeSync: (() => void) | null = null;

    async function initializeMap() {
      if (!containerRef.current || mapRef.current) return;

      try {
        const googleMaps = await loadGoogleMaps();
        if (cancelled || !containerRef.current) return;

        const position = { lat: latitude, lng: longitude };
        const map = new googleMaps.Map(containerRef.current, {
          center: position,
          zoom: 16,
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

        const marker = new googleMaps.AdvancedMarkerElement({
          position,
          map,
          title: name,
        });

        const content = document.createElement("div");
        content.className = "px-1 py-0.5 text-sm font-semibold";
        content.textContent = name;

        const infoWindow = new googleMaps.InfoWindow({ content });
        const handleMarkerClick = () => {
          infoWindow.open({ map, anchor: marker });
        };

        marker.addEventListener("gmp-click", handleMarkerClick);
        listenersRef.current.push({
          remove: () =>
            marker.removeEventListener("gmp-click", handleMarkerClick),
        });

        mapRef.current = map;
        markerRef.current = marker;
        infoWindowRef.current = infoWindow;
      } catch (error) {
        console.error("Could not initialize Google business map:", error);
        if (!cancelled) setLoadError(true);
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      for (const listener of listenersRef.current) listener.remove();
      listenersRef.current = [];
      infoWindowRef.current?.close();
      infoWindowRef.current = null;
      if (markerRef.current) markerRef.current.map = null;
      markerRef.current = null;
      stopThemeSync?.();
      mapRef.current = null;
    };
  }, [latitude, longitude, name]);

  if (loadError) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-3xl border border-border bg-muted/40 p-8 text-center">
        <div>
          <MapPin className="mx-auto size-8 text-primary" aria-hidden />
          <p className="mt-3 font-semibold text-foreground">No pudimos cargar el mapa.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Podés usar el botón “Cómo llegar” para abrir la ubicación.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-64 w-full overflow-hidden rounded-3xl border border-border bg-muted sm:h-72"
      aria-label={`Mapa de ${name}`}
    />
  );
}
