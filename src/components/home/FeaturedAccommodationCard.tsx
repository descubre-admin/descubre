/* eslint-disable @next/next/no-img-element */

import Link from "next/link";

import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";
import {
  ArrowUpRight,
  BedDouble,
  ImageIcon,
  MapPin,
  Users,
  Waves,
} from "lucide-react";

import type { FeaturedAccommodation } from "@/types/featuredAccommodation";

type FeaturedAccommodationCardProps = {
  accommodation: FeaturedAccommodation;
};

export function FeaturedAccommodationCard({
  accommodation,
}: FeaturedAccommodationCardProps) {
  const formattedPrice = formatPrice(
    accommodation.pricePerNight,
    accommodation.currencyCode,
  );
  const capacityLabel = formatCount(accommodation.capacity, "persona", "personas");
  const bedroomsLabel = formatCount(accommodation.bedrooms, "dormitorio", "dormitorios");

  return (
    <article className="group min-w-0">
      <Link
        href={getPublicEstablishmentPath(accommodation.citySlug, accommodation.slug)}
        aria-label={`Ver alojamiento ${accommodation.name}`}
        className="block overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-[#0D2B45]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <div className="relative aspect-[16/11] overflow-hidden rounded-[1.35rem] bg-muted">
          {accommodation.coverImageUrl ? (
            <img
              src={accommodation.coverImageUrl}
              alt={`Vista de ${accommodation.name}`}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <div className="flex flex-col items-center gap-3">
                <ImageIcon className="size-8" aria-hidden />
                <span className="text-sm font-medium">Imagen no disponible</span>
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2B45]/65 via-transparent to-transparent" aria-hidden />

          <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-[#0D2B45]/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            Destacado
          </span>

          {formattedPrice && (
            <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-2.5 shadow-lg shadow-[#0D2B45]/15 backdrop-blur-md">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Desde</span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-lg font-bold tracking-tight text-foreground">{formattedPrice}</span>
                <span className="text-xs font-medium text-muted-foreground">/ noche</span>
              </div>
            </div>
          )}
        </div>

        <div className="px-2 pb-3 pt-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="line-clamp-2 text-xl font-bold tracking-tight text-foreground transition group-hover:text-primary">
              {accommodation.name}
            </h3>
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary transition group-hover:bg-[#0D2B45] group-hover:text-white">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
              <span className="truncate">{accommodation.cityName}</span>
            </span>

            {accommodation.distanceToBeach !== null && (
              <>
                <span className="text-border" aria-hidden>·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Waves className="size-4 shrink-0 text-[#2CB7B2]" aria-hidden />
                  {formatDistanceToBeach(accommodation.distanceToBeach)}
                </span>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-4">
            <FeatureBadge icon={<Users className="size-4" aria-hidden />} label={capacityLabel} />
            <FeatureBadge icon={<BedDouble className="size-4" aria-hidden />} label={bedroomsLabel} />
          </div>
        </div>
      </Link>
    </article>
  );
}

type FeatureBadgeProps = { icon: React.ReactNode; label: string };

function FeatureBadge({ icon, label }: FeatureBadgeProps) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-2 text-xs font-semibold text-muted-foreground ring-1 ring-border">
      <span className="text-primary">{icon}</span>
      {label}
    </span>
  );
}

function formatPrice(price: number | null, currencyCode: string): string | null {
  if (price === null) return null;
  try {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${currencyCode} ${new Intl.NumberFormat("es-AR").format(price)}`;
  }
}

function formatCount(value: number, singular: string, plural: string): string {
  return `${value} ${value === 1 ? singular : plural}`;
}

function formatDistanceToBeach(distanceInMeters: number): string {
  if (distanceInMeters < 1000) return `${distanceInMeters} m de la playa`;
  return `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 }).format(distanceInMeters / 1000)} km de la playa`;
}
