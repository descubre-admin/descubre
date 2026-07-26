/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import {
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
  const formattedPrice =
    accommodation.pricePerNight !== null
      ? new Intl.NumberFormat("es-AR", {
          style: "currency",
          currency:
            accommodation.currencyCode,
          maximumFractionDigits: 0,
        }).format(
          accommodation.pricePerNight,
        )
      : null;

  return (
    <article className="group min-w-0 overflow-hidden rounded-3xl bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-950/10">
      <Link
        href={`/establishments/${accommodation.slug}`}
        className="block"
      >
        <div className="relative aspect-[16/11] overflow-hidden rounded-[1.35rem] bg-slate-200">
          {accommodation.coverImageUrl ? (
            <img
              src={accommodation.coverImageUrl}
              alt={`Foto de ${accommodation.name}`}
              className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-slate-400">
              <div className="flex flex-col items-center gap-3">
                <ImageIcon className="size-8" />

                <span className="text-sm font-medium">
                  Sin imagen
                </span>
              </div>
            </div>
          )}

          {formattedPrice && (
            <div className="absolute bottom-4 left-4 rounded-full bg-white/95 px-4 py-2 shadow-sm backdrop-blur">
              <span className="font-bold text-slate-950">
                {formattedPrice}
              </span>

              <span className="text-sm text-slate-600">
                {" "}
                / noche
              </span>
            </div>
          )}
        </div>

        <div className="px-2 pb-3 pt-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-xl font-bold tracking-tight text-slate-950 transition group-hover:text-emerald-700">
              {accommodation.name}
            </h3>

            <span className="shrink-0 text-sm font-semibold text-emerald-700">
              Ver →
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="size-4 shrink-0" />

            <span>{accommodation.cityName}</span>

            {accommodation.distanceToBeach !==
              null && (
              <>
                <span aria-hidden="true">·</span>

                <Waves className="size-4 shrink-0" />

                <span>
                  {accommodation.distanceToBeach} m
                  de la playa
                </span>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <FeatureBadge
              icon={<Users className="size-4" />}
              label={`${accommodation.capacity} personas`}
            />

            <FeatureBadge
              icon={
                <BedDouble className="size-4" />
              }
              label={`${accommodation.bedrooms} dormitorios`}
            />
          </div>
        </div>
      </Link>
    </article>
  );
}

type FeatureBadgeProps = {
  icon: React.ReactNode;
  label: string;
};

function FeatureBadge({
  icon,
  label,
}: FeatureBadgeProps) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
      <span className="text-emerald-700">
        {icon}
      </span>

      {label}
    </span>
  );
}