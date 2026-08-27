"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BedDouble,
  Car,
  Check,
  ChevronRight,
  PawPrint,
  ShowerHead,
  Users,
} from "lucide-react";

import { PublicAvailabilityInquiry } from "@/components/calendar/PublicAvailabilityInquiry";
import { UnitImageCarousel } from "@/components/accommodation/UnitImageCarousel";
import type { PublicAccommodationUnit } from "@/repositories/publicEstablishmentRepository";

export function MobileComplexUnits({
  units,
  complexName,
  whatsapp,
  commonAmenityIds,
}: {
  units: PublicAccommodationUnit[];
  complexName: string;
  whatsapp: string | null;
  commonAmenityIds: string[];
}) {
  const [showAll, setShowAll] = useState(false);
  const [openUnitId, setOpenUnitId] = useState<string | null>(null);
  const visibleUnits = showAll ? units : units.slice(0, 1);

  function toggleUnit(unitId: string) {
    setOpenUnitId((current) => (current === unitId ? null : unitId));
  }

  return (
    <div>
      <div className="space-y-3">
        {visibleUnits.map((unit) => (
          <MobileUnitCard
            key={unit.id}
            unit={unit}
            complexName={complexName}
            whatsapp={whatsapp}
            commonAmenityIds={commonAmenityIds}
            isOpen={openUnitId === unit.id}
            onToggle={() => toggleUnit(unit.id)}
          />
        ))}
      </div>

      {units.length > 1 ? (
        <button
          type="button"
          onClick={() => {
            setShowAll((current) => !current);
            setOpenUnitId(null);
          }}
          className="mt-4 text-sm font-extrabold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          aria-expanded={showAll}
        >
          {showAll ? "Ver menos unidades" : `Ver todas las unidades (${units.length})`}
        </button>
      ) : null}
    </div>
  );
}

function MobileUnitCard({
  unit,
  complexName,
  whatsapp,
  commonAmenityIds,
  isOpen,
  onToggle,
}: {
  unit: PublicAccommodationUnit;
  complexName: string;
  whatsapp: string | null;
  commonAmenityIds: string[];
  isOpen: boolean;
  onToggle: () => void;
}) {
  const images = [...unit.images].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });
  const cover = images[0];
  const commonAmenitySet = new Set(commonAmenityIds);
  const unitOnlyAmenities = unit.amenities.filter(
    (amenity) => !commonAmenitySet.has(amenity.id),
  );
  const panelId = `mobile-unit-${unit.id}`;

  return (
    <article className="overflow-hidden rounded-[20px] border border-border/70 bg-background shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <div className="relative h-[86px] w-[104px] shrink-0 overflow-hidden rounded-2xl bg-muted">
          {cover ? (
            <Image
              src={cover.publicUrl}
              alt={cover.altText ?? unit.name}
              fill
              sizes="104px"
              className="object-cover"
            />
          ) : (
            <div className="size-full bg-gradient-to-br from-secondary via-background to-muted" />
          )}
          {images.length > 1 ? (
            <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur">
              {images.length} fotos
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-black tracking-tight">{unit.name}</h3>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-primary" aria-hidden />
              {unit.capacity} {unit.capacity === 1 ? "huésped" : "huéspedes"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-4 text-primary" aria-hidden />
              {unit.bedrooms} {unit.bedrooms === 1 ? "dormitorio" : "dormitorios"}
            </span>
          </div>
          <p className="mt-2.5 text-sm font-extrabold text-primary">
            {unit.pricePerNight != null
              ? `Desde ${formatPrice(unit.pricePerNight, unit.currencyCode)}`
              : "Consultar precio"}
            {unit.pricePerNight != null ? (
              <span className="ml-1 font-medium text-muted-foreground">por noche</span>
            ) : null}
          </p>
        </div>

        <ChevronRight
          className={`size-6 shrink-0 text-primary transition-transform ${isOpen ? "rotate-90" : ""}`}
          aria-hidden
        />
      </button>

      {isOpen ? (
        <div id={panelId} className="border-t border-border/60">
          {images.length > 0 ? (
            <div className="h-[230px] overflow-hidden bg-muted">
              <UnitImageCarousel images={images} unitName={unit.name} />
            </div>
          ) : null}

          <div className="px-4 pb-4 pt-4">
            {unit.description ? (
              <p className="text-sm leading-6 text-muted-foreground">{unit.description}</p>
            ) : null}

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShowerHead className="size-4 text-primary" aria-hidden />
                {unit.bathrooms} {unit.bathrooms === 1 ? "baño" : "baños"}
              </span>
              {unit.hasGarage ? (
                <span className="inline-flex items-center gap-1.5">
                  <Car className="size-4 text-primary" aria-hidden /> Cochera
                </span>
              ) : null}
              {unit.allowsPets ? (
                <span className="inline-flex items-center gap-1.5">
                  <PawPrint className="size-4 text-primary" aria-hidden /> Mascotas
                </span>
              ) : null}
            </div>

            {unitOnlyAmenities.length > 0 ? (
              <div className="mt-5">
                <h4 className="text-sm font-black text-foreground">Servicios de esta unidad</h4>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {unitOnlyAmenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="flex min-w-0 items-center gap-2 rounded-xl bg-secondary px-3 py-2.5 text-xs font-semibold text-foreground"
                    >
                      <Check className="size-3.5 shrink-0 text-primary" aria-hidden />
                      <span className="min-w-0 break-words">{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-5 border-t border-border/60 pt-5">
              {unit.isAvailable ? (
                <PublicAvailabilityInquiry
                  establishmentName={`${complexName} - ${unit.name}`}
                  whatsapp={whatsapp}
                  maximumGuests={unit.capacity}
                  blockedPeriods={unit.blockedPeriods}
                />
              ) : (
                <div className="rounded-2xl border border-border bg-muted/25 p-4 text-sm text-muted-foreground">
                  Esta unidad está marcada temporalmente como no disponible. Podés consultar al anfitrión por próximas fechas.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function formatPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("es-AR")}`;
  }
}
