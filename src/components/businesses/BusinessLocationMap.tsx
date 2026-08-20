"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

import {
  loadLeaflet,
  type LeafletMapInstance,
  type LeafletMarkerInstance,
} from "@/lib/leaflet";
import {
  getTomTomApiKey,
  getTomTomRasterTileUrl,
  syncTomTomTileLayerWithTheme,
} from "@/lib/tomtom";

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
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const markerRef = useRef<LeafletMarkerInstance | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stopThemeSync: (() => void) | null = null;

    async function initializeMap() {
      if (!containerRef.current || mapRef.current) return;

      try {
        const apiKey = getTomTomApiKey();
        if (!apiKey) {
          throw new Error("Missing NEXT_PUBLIC_TOMTOM_API_KEY.");
        }

        const leaflet = await loadLeaflet();
        if (cancelled || !containerRef.current) return;

        const position: [number, number] = [latitude, longitude];
        const map = leaflet
          .map(containerRef.current, { scrollWheelZoom: false })
          .setView(position, 16);

        const tileLayer = leaflet
          .tileLayer(getTomTomRasterTileUrl(apiKey), {
            attribution: "&copy; TomTom",
            maxZoom: 22,
          })
          .addTo(map);

        stopThemeSync = syncTomTomTileLayerWithTheme(tileLayer, apiKey);

        const businessIcon = leaflet.divIcon({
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

        const marker = leaflet
          .marker(position, { icon: businessIcon })
          .addTo(map);

        marker.bindPopup(
          `<strong>${name}</strong>`,
          { offset: [0, -8] },
        );

        mapRef.current = map;
        markerRef.current = marker;
      } catch (error) {
        console.error("Could not initialize business map:", error);
        if (!cancelled) setLoadError(true);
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
