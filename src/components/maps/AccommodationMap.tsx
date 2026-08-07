"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BedDouble, List, MapPin, Users } from "lucide-react";

import {
  createAccommodationMarkerIcon,
  loadLeaflet,
  type LeafletMapInstance,
  type LeafletMarkerInstance,
} from "@/lib/leaflet";
import { getTomTomApiKey, getTomTomRasterTileUrl } from "@/lib/tomtom";
import type { AccommodationListing } from "@/types/accommodationListing";
import { formatCurrency } from "@/utils/formatCurrency";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";

const RETA_CENTER: [number, number] = [-38.8945, -60.3478];

type AccommodationMapProps = {
  accommodations: AccommodationListing[];
};

export function AccommodationMap({ accommodations }: AccommodationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const markersRef = useRef<LeafletMarkerInstance[]>([]);
  const [loadError, setLoadError] = useState(false);
  const mappedAccommodations = useMemo(
    () =>
      accommodations.filter(
        (item) => item.latitude !== null && item.longitude !== null,
      ),
    [accommodations],
  );

  useEffect(() => {
    let cancelled = false;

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

        leaflet
          .tileLayer(getTomTomRasterTileUrl(tomTomApiKey), {
            attribution: "&copy; TomTom",
            maxZoom: 22,
          })
          .addTo(map);

        const bounds: Array<[number, number]> = [];

        for (const accommodation of mappedAccommodations) {
          if (accommodation.latitude === null || accommodation.longitude === null) {
            continue;
          }

          const position: [number, number] = [
            accommodation.latitude,
            accommodation.longitude,
          ];
          bounds.push(position);

          const priceLabel = accommodation.pricePerNight === null
            ? "Consultar"
            : formatCurrency(
                accommodation.pricePerNight,
                accommodation.currencyCode,
              );

          const popup = document.createElement("article");
          popup.className = "descubre-map-popup";

          const title = document.createElement("strong");
          title.textContent = accommodation.name;
          popup.appendChild(title);

          const details = document.createElement("p");
          details.textContent = `${accommodation.capacity} huéspedes · ${accommodation.bedrooms} dormitorios`;
          popup.appendChild(details);

          const price = document.createElement("p");
          price.className = "descubre-map-popup-price";
          price.textContent = accommodation.pricePerNight === null
            ? "Precio a consultar"
            : `${priceLabel} por noche`;
          popup.appendChild(price);

          const link = document.createElement("a");
          link.href = getPublicEstablishmentPath(
            accommodation.citySlug,
            accommodation.slug,
          );
          link.textContent = "Ver alojamiento";
          popup.appendChild(link);

          const marker = leaflet.marker(position, {
            icon: createAccommodationMarkerIcon(leaflet, priceLabel),
          });
          marker.bindPopup(popup).addTo(map);
          markersRef.current.push(marker);
        }

        if (bounds.length === 1) {
          map.setView(bounds[0], 16);
        } else if (bounds.length > 1) {
          map.fitBounds(bounds, { padding: [48, 48] });
        }

        mapRef.current = map;
      } catch (error) {
        console.error("Could not initialize accommodation map:", error);
        setLoadError(true);
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      for (const marker of markersRef.current) {
        marker.remove();
      }
      markersRef.current = [];
      mapRef.current?.off();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [mappedAccommodations]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Alojamientos en Reta
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Explorá dónde alojarte
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Elegí una zona del balneario y abrí cada marcador para conocer el alojamiento.
          </p>
        </div>

        <Link
          href="/accommodations"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-foreground transition hover:bg-background"
        >
          <List className="size-4" aria-hidden />
          Ver como lista
        </Link>
      </div>

      <div className="mt-7 overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
        {loadError ? (
          <div className="flex min-h-[560px] items-center justify-center p-8 text-center">
            <div>
              <MapPin className="mx-auto size-10 text-primary" aria-hidden />
              <h2 className="mt-4 text-xl font-bold text-foreground">
                No pudimos cargar el mapa
              </h2>
              <p className="mt-2 text-muted-foreground">
                Verificá la conexión y la variable NEXT_PUBLIC_TOMTOM_API_KEY.
              </p>
            </div>
          </div>
        ) : mappedAccommodations.length === 0 ? (
          <div className="flex min-h-[560px] items-center justify-center p-8 text-center">
            <div>
              <MapPin className="mx-auto size-10 text-primary" aria-hidden />
              <h2 className="mt-4 text-xl font-bold text-foreground">
                Todavía no hay alojamientos ubicados
              </h2>
              <p className="mt-2 max-w-md text-muted-foreground">
                Los propietarios deben marcar la ubicación desde la edición de su alojamiento.
              </p>
            </div>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="h-[560px] w-full lg:h-[680px]"
            aria-label="Mapa de alojamientos publicados en Balneario Reta"
          />
        )}
      </div>

      {mappedAccommodations.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <MapPin className="size-4 text-primary" aria-hidden />
            {mappedAccommodations.length} ubicados en el mapa
          </span>
          <span className="inline-flex items-center gap-2">
            <Users className="size-4 text-primary" aria-hidden />
            Tocá un precio para ver los detalles
          </span>
          <span className="inline-flex items-center gap-2">
            <BedDouble className="size-4 text-primary" aria-hidden />
            Solo se muestran publicaciones activas
          </span>
        </div>
      )}
    </div>
  );
}
