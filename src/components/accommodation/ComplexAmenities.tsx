"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  BedDouble,
  Car,
  CookingPot,
  Flame,
  Flower2,
  House,
  Microwave,
  PawPrint,
  Refrigerator,
  Snowflake,
  Sparkles,
  Trees,
  Tv,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
} from "lucide-react";

import type { PublicAmenity } from "@/repositories/publicEstablishmentRepository";

const amenityIcons: Record<string, LucideIcon> = {
  BedDouble,
  Car,
  CookingPot,
  Flame,
  Flower2,
  House,
  Microwave,
  PawPrint,
  Refrigerator,
  Snowflake,
  Sparkles,
  Trees,
  Tv,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
};

export function ComplexAmenities({ amenities }: { amenities: PublicAmenity[] }) {
  const [expanded, setExpanded] = useState(false);
  const visibleAmenities = expanded ? amenities : amenities.slice(0, 4);
  const canExpand = amenities.length > 4;

  return (
    <section className="border-b border-border/70 py-4 sm:py-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">
          Servicios del complejo
        </h2>

        {canExpand ? (
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="shrink-0 text-sm font-extrabold text-primary underline underline-offset-4 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-expanded={expanded}
          >
            {expanded ? "Ver menos" : "Ver todos"}
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {visibleAmenities.map((amenity) => (
          <AmenityItem key={amenity.id} amenity={amenity} />
        ))}
      </div>
    </section>
  );
}

function AmenityItem({ amenity }: { amenity: PublicAmenity }) {
  const Icon = amenity.iconName ? amenityIcons[amenity.iconName] ?? Sparkles : Sparkles;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-2 text-sm text-card-foreground">
      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
      <span className="font-semibold">
        {amenity.name}
      </span>
    </div>
  );
}
