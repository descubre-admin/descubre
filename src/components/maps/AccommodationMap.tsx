"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin } from "lucide-react";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";
import {
  DESCUBRE_GOOGLE_MAP_ID,
  loadGoogleMaps,
  syncGoogleMapWithTheme,
  type GoogleInfoWindowInstance,
  type GoogleMapInstance,
  type GoogleAdvancedMarkerInstance,
  type GoogleMapsListener,
} from "@/lib/googleMaps";
import type { AccommodationListing } from "@/types/accommodationListing";
import { formatCurrency } from "@/utils/formatCurrency";

type AccommodationMapProps = {
  accommodations: AccommodationListing[];
  localityName?: string;
};

type PopupPortal = {
  id: string;
  container: HTMLDivElement;
  accommodation: AccommodationListing;
  close: () => void;
};

export function AccommodationMap({ accommodations, localityName }: AccommodationMapProps) {
  const mappedAccommodations = useMemo(
    () =>
      accommodations.filter(
        (item) => item.latitude !== null && item.longitude !== null,
      ),
    [accommodations],
  );

  if (mappedAccommodations.length === 0) {
    return (
      <div>
        <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <MapState
            title="Estos resultados todavía no tienen ubicación"
            description="Los alojamientos coinciden con tus filtros, pero sus propietarios todavía no marcaron una ubicación en el mapa."
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <GoogleAccommodationMap accommodations={mappedAccommodations} localityName={localityName} />

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <MapPin className="size-4 text-primary" aria-hidden />
          {mappedAccommodations.length === 1
            ? "1 resultado ubicado en el mapa"
            : `${mappedAccommodations.length} resultados ubicados en el mapa`}
        </span>
      </div>
    </div>
  );
}

type GoogleAccommodationMapProps = {
  accommodations: AccommodationListing[];
  localityName?: string;
};

function GoogleAccommodationMap({ accommodations, localityName }: GoogleAccommodationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GoogleMapInstance | null>(null);
  const markersRef = useRef<GoogleAdvancedMarkerInstance[]>([]);
  const infoWindowsRef = useRef<GoogleInfoWindowInstance[]>([]);
  const listenersRef = useRef<GoogleMapsListener[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [popupPortals, setPopupPortals] = useState<PopupPortal[]>([]);

  useEffect(() => {
    let cancelled = false;
    let stopThemeSync: (() => void) | null = null;

    async function initializeMap() {
      if (!containerRef.current || mapRef.current) return;

      try {
        const googleMaps = await loadGoogleMaps();
        if (cancelled || !containerRef.current) return;

        const first = accommodations.find(({ latitude, longitude }) => latitude !== null && longitude !== null);
        if (!first || first.latitude === null || first.longitude === null) return;
        const map = new googleMaps.Map(containerRef.current, {
          center: { lat: first.latitude, lng: first.longitude },
          zoom: 14,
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

        const bounds = new googleMaps.LatLngBounds();
        const nextPopupPortals: PopupPortal[] = [];
        let locatedCount = 0;

        for (const accommodation of accommodations) {
          if (accommodation.latitude === null || accommodation.longitude === null) {
            continue;
          }

          const position = {
            lat: accommodation.latitude,
            lng: accommodation.longitude,
          };
          bounds.extend(position);
          locatedCount += 1;

          const priceLabel =
            accommodation.pricePerNight === null
              ? "Consultar"
              : formatCurrency(
                  accommodation.pricePerNight,
                  accommodation.currencyCode,
                );

          const popupContainer = document.createElement("div");
          popupContainer.className = "descubre-map-card-popup";

          const markerContent = document.createElement("div");
          markerContent.className =
            "rounded-full border border-white/80 bg-[#0D2B45] px-2.5 py-1 text-[11px] font-bold text-white shadow-md";
          markerContent.textContent = priceLabel;

          const marker = new googleMaps.AdvancedMarkerElement({
            position,
            map,
            title: accommodation.name,
            content: markerContent,
            gmpClickable: true,
          });

          const infoWindow = new googleMaps.InfoWindow({
            content: popupContainer,
            maxWidth: 340,
            headerDisabled: true,
          });

          nextPopupPortals.push({
            id: accommodation.id,
            container: popupContainer,
            accommodation,
            close: () => infoWindow.close(),
          });

          const handleMarkerClick = () => {
            for (const openInfoWindow of infoWindowsRef.current) {
              openInfoWindow.close();
            }
            infoWindow.open({ map, anchor: marker });
          };

          marker.addEventListener("gmp-click", handleMarkerClick);
          listenersRef.current.push({
            remove: () =>
              marker.removeEventListener("gmp-click", handleMarkerClick),
          });

          markersRef.current.push(marker);
          infoWindowsRef.current.push(infoWindow);
        }

        if (locatedCount === 1) {
          const only = accommodations.find(
            (item) => item.latitude !== null && item.longitude !== null,
          );

          if (
            only &&
            only.latitude !== null &&
            only.longitude !== null
          ) {
            map.setCenter({
              lat: only.latitude,
              lng: only.longitude,
            });
            map.setZoom(16);
          }
        } else if (locatedCount > 1) {
          map.fitBounds(bounds, 48);
        }

        mapRef.current = map;
        if (!cancelled) setPopupPortals(nextPopupPortals);
      } catch (error) {
        console.error("Could not initialize Google accommodation map:", error);
        if (!cancelled) setLoadError(true);
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      for (const listener of listenersRef.current) listener.remove();
      listenersRef.current = [];
      for (const infoWindow of infoWindowsRef.current) infoWindow.close();
      infoWindowsRef.current = [];
      for (const marker of markersRef.current) marker.map = null;
      markersRef.current = [];
      stopThemeSync?.();
      mapRef.current = null;
    };
  }, [accommodations]);

  if (loadError) {
    return (
      <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
        <MapState
          title="No pudimos cargar el mapa"
          description="No pudimos mostrar las ubicaciones en este momento. Intentá nuevamente más tarde."
        />
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
        <div
          ref={containerRef}
          className="h-[520px] w-full sm:h-[580px] lg:h-[680px]"
          aria-label={localityName ? `Mapa de alojamientos en ${localityName}` : "Mapa de alojamientos filtrados"}
        />
      </div>

      {popupPortals.map(({ id, container, accommodation, close }) =>
        createPortal(
          <div className="relative">
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar ficha del alojamiento"
              className="absolute right-2 top-2 z-20 inline-flex size-11 items-center justify-center rounded-full border border-white/80 bg-[#fff] text-[#0D2B45] shadow-md transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none select-none font-sans text-[28px] font-bold leading-none"
                style={{ color: "#0D2B45" }}
              >
                ×
              </span>
            </button>
            <AccommodationCard accommodation={accommodation} variant="map" />
          </div>,
          container,
          id,
        ),
      )}
    </>
  );
}

type MapStateProps = {
  title: string;
  description: string;
};

function MapState({ title, description }: MapStateProps) {
  return (
    <div className="flex min-h-[520px] items-center justify-center p-8 text-center sm:min-h-[580px] lg:min-h-[680px]">
      <div>
        <MapPin className="mx-auto size-10 text-primary" aria-hidden />
        <h2 className="mt-4 text-xl font-bold text-foreground">{title}</h2>
        <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
