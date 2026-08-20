"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BedDouble, MapPin, Users } from "lucide-react";

import { AccommodationCard } from "@/components/accommodation/AccommodationCard";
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
import type { AccommodationListing } from "@/types/accommodationListing";
import { formatCurrency } from "@/utils/formatCurrency";

const RETA_CENTER: [number, number] = [-38.8945, -60.3478];

type AccommodationMapProps = {
  accommodations: AccommodationListing[];
};

type PopupPortal = {
  id: string;
  container: HTMLDivElement;
  accommodation: AccommodationListing;
};

export function AccommodationMap({ accommodations }: AccommodationMapProps) {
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
      <LeafletAccommodationMap accommodations={mappedAccommodations} />

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <MapPin className="size-4 text-primary" aria-hidden />
          {mappedAccommodations.length === 1
            ? "1 resultado ubicado en el mapa"
            : `${mappedAccommodations.length} resultados ubicados en el mapa`}
        </span>

        <span className="inline-flex items-center gap-2">
          <Users className="size-4 text-primary" aria-hidden />
          Tocá un precio para ver los detalles
        </span>

        <span className="inline-flex items-center gap-2">
          <BedDouble className="size-4 text-primary" aria-hidden />
          El mapa respeta tu búsqueda y filtros
        </span>
      </div>
    </div>
  );
}

type LeafletAccommodationMapProps = {
  accommodations: AccommodationListing[];
};

function LeafletAccommodationMap({
  accommodations,
}: LeafletAccommodationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const markersRef = useRef<LeafletMarkerInstance[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [popupPortals, setPopupPortals] = useState<PopupPortal[]>([]);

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

        const map = leaflet
          .map(containerRef.current, { scrollWheelZoom: true })
          .setView(RETA_CENTER, 14);

        const tileLayer = leaflet
          .tileLayer(getTomTomRasterTileUrl(tomTomApiKey), {
            attribution: "&copy; TomTom",
            maxZoom: 22,
          })
          .addTo(map);

        stopThemeSync = syncTomTomTileLayerWithTheme(tileLayer, tomTomApiKey);

        const bounds: Array<[number, number]> = [];
        const nextPopupPortals: PopupPortal[] = [];

        for (const accommodation of accommodations) {
          if (
            accommodation.latitude === null ||
            accommodation.longitude === null
          ) {
            continue;
          }

          const position: [number, number] = [
            accommodation.latitude,
            accommodation.longitude,
          ];

          bounds.push(position);

          const priceLabel =
            accommodation.pricePerNight === null
              ? "Consultar"
              : formatCurrency(
                  accommodation.pricePerNight,
                  accommodation.currencyCode,
                );

          const popupContainer = document.createElement("div");
          popupContainer.className = "descubre-map-card-popup";

          nextPopupPortals.push({
            id: accommodation.id,
            container: popupContainer,
            accommodation,
          });

          const marker = leaflet.marker(position, {
            icon: createAccommodationMarkerIcon(leaflet, priceLabel),
          });

          marker
            .bindPopup(popupContainer, {
              className: "descubre-leaflet-popup",
              maxWidth: 310,
              minWidth: 286,
              offset: [0, -8],
            })
            .addTo(map);

          markersRef.current.push(marker);
        }

        if (bounds.length === 1) {
          map.setView(bounds[0], 16);
        } else if (bounds.length > 1) {
          map.fitBounds(bounds, { padding: [48, 48] });
        }

        mapRef.current = map;

        if (!cancelled) {
          setPopupPortals(nextPopupPortals);
        }
      } catch (error) {
        console.error("Could not initialize accommodation map:", error);

        if (!cancelled) {
          setLoadError(true);
        }
      }
    }

    initializeMap();

    return () => {
      cancelled = true;

      for (const marker of markersRef.current) {
        marker.remove();
      }

      markersRef.current = [];
      stopThemeSync?.();
      mapRef.current?.off();
      mapRef.current?.remove();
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
          aria-label="Mapa de alojamientos filtrados en Balneario Reta"
        />
      </div>

      {popupPortals.map(({ id, container, accommodation }) =>
        createPortal(
          <AccommodationCard accommodation={accommodation} variant="map" />,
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
