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
    <section className="border-b border-border/70 py-6 sm:py-10">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-black tracking-tight sm:text-3xl">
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

      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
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
    <div className="min-w-0 text-center sm:flex sm:items-center sm:gap-3 sm:rounded-2xl sm:border sm:border-border/70 sm:bg-white sm:px-4 sm:py-3.5 sm:text-left sm:shadow-sm">
      <span className="mx-auto flex size-10 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary sm:mx-0 sm:size-9 sm:shrink-0 sm:rounded-xl sm:border-0 sm:bg-secondary">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="mt-1.5 block break-words text-[11px] font-semibold leading-4 text-foreground sm:mt-0 sm:text-sm sm:font-bold">
        {amenity.name}
      </span>
    </div>
  );
}
