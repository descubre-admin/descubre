/* eslint-disable @next/next/no-img-element */

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Car,
  ImageIcon,
  MapPin,
  PawPrint,
  ShowerHead,
  Users,
  Waves,
} from "lucide-react";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import type { AccommodationListing } from "@/types/accommodationListing";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";

type AccommodationCardProps = {
  accommodation: AccommodationListing;
  variant?: "default" | "map";
};

export function AccommodationCard({
  accommodation,
  variant = "default",
}: AccommodationCardProps) {
  const publicPath = getPublicEstablishmentPath(
    accommodation.citySlug,
    accommodation.slug,
  );

  if (variant === "map") {
    return (
      <article className="group w-[286px] overflow-hidden rounded-[22px] bg-white text-left">
        <Link
          href={publicPath}
          aria-label={`Ver ${accommodation.name}`}
          className="relative block aspect-[16/9] overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {accommodation.coverImageUrl ? (
            <img
              src={accommodation.coverImageUrl}
              alt={accommodation.coverImageAlt || accommodation.name}
              className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-secondary via-background to-muted">
              <ImageIcon aria-hidden className="size-8 text-primary" />
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
          <span
            className={[
              "absolute left-3 top-3 inline-flex min-h-7 items-center rounded-full px-2.5 text-[11px] font-extrabold shadow-sm",
              accommodation.isAvailable
                ? "bg-emerald-600 text-white"
                : "bg-amber-500 text-white",
            ].join(" ")}
          >
            {accommodation.isAvailable ? "Consultar disponibilidad" : "No disponible"}
          </span>
        </Link>

        <div className="p-4">
          <Link href={publicPath} className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <h3 className="line-clamp-1 text-base font-extrabold tracking-tight text-foreground transition group-hover:text-primary">
              {accommodation.name}
            </h3>
          </Link>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin aria-hidden className="size-3.5 shrink-0 text-primary" />
            <span>Reta, Buenos Aires</span>
          </div>

          <div className="mt-3 flex items-center gap-3 border-y border-border/60 py-2.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Users aria-hidden className="size-3.5 text-primary" />
              <strong className="text-foreground">{accommodation.capacity}</strong> huéspedes
            </span>
            <span className="inline-flex items-center gap-1">
              <BedDouble aria-hidden className="size-3.5 text-primary" />
              <strong className="text-foreground">{accommodation.bedrooms}</strong> dorm.
            </span>
            <span className="inline-flex items-center gap-1">
              <ShowerHead aria-hidden className="size-3.5 text-primary" />
              <strong className="text-foreground">{accommodation.bathrooms}</strong> baños
            </span>
          </div>

          <div className="mt-3">
            <div className="min-w-0">
              {accommodation.pricePerNight !== null ? (
                <>
                  <p className="truncate text-lg font-extrabold tracking-tight text-foreground">
                    {formatPrice(accommodation.pricePerNight, accommodation.currencyCode)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">por noche</p>
                </>
              ) : (
                <p className="text-sm font-extrabold text-foreground">Consultar precio</p>
              )}
            </div>

            <Link
              href={publicPath}
              className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#127d8b] px-4 text-sm font-extrabold text-white! no-underline shadow-sm transition hover:bg-[#0f6c78] hover:text-white! focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#127d8b] focus-visible:ring-offset-2"
            >
              Ver detalle
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-border/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/10">
      <div className="relative">
        <Link
          href={publicPath}
          aria-label={`Ver ${accommodation.name}`}
          className="relative block aspect-[16/10] overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {accommodation.coverImageUrl ? (
            <img
              src={accommodation.coverImageUrl}
              alt={
                accommodation.coverImageAlt ||
                accommodation.name
              }
              className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-secondary via-background to-muted">
              <div className="flex flex-col items-center text-center text-muted-foreground">
                <div className="flex size-14 items-center justify-center rounded-full bg-white/90 text-primary shadow-sm">
                  <ImageIcon
                    aria-hidden
                    className="size-7"
                  />
                </div>

                <p className="mt-3 text-sm font-semibold">
                  Sin imagen de portada
                </p>
              </div>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <span
            className={[
              "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-extrabold shadow-sm backdrop-blur-md",
              accommodation.isAvailable
                ? "bg-emerald-600 text-white"
                : "bg-amber-500 text-white",
            ].join(" ")}
          >
            {accommodation.isAvailable
              ? "Consultar disponibilidad"
              : "No disponible"}
          </span>

          <div className="pointer-events-auto">
            <FavoriteButton
              establishmentId={accommodation.id}
              establishmentName={accommodation.name}
              className="size-10 border-white/70 bg-white/95 shadow-md backdrop-blur-md"
            />
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-foreground shadow-md backdrop-blur-md">
            <Users
              aria-hidden
              className="size-4 text-primary"
            />

            Hasta {accommodation.capacity}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div>
          <Link
            href={publicPath}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <h2 className="line-clamp-1 text-xl font-extrabold tracking-tight text-foreground transition group-hover:text-primary">
              {accommodation.name}
            </h2>
          </Link>

          <div className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin
              aria-hidden
              className="size-4 shrink-0 text-primary"
            />

            <span className="truncate">
              Reta, Buenos Aires
            </span>
          </div>
        </div>

        <p className="mt-3 line-clamp-1 text-sm leading-6 text-muted-foreground">
          {accommodation.description ??
            "Descubrí este alojamiento y consultá su disponibilidad."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border/60 py-3">
          <CompactFeature
            icon={
              <BedDouble
                aria-hidden
                className="size-4"
              />
            }
            value={accommodation.bedrooms}
            label={
              accommodation.bedrooms === 1
                ? "dormitorio"
                : "dormitorios"
            }
          />

          <CompactFeature
            icon={
              <ShowerHead
                aria-hidden
                className="size-4"
              />
            }
            value={accommodation.bathrooms}
            label={
              accommodation.bathrooms === 1
                ? "baño"
                : "baños"
            }
          />

          <CompactFeature
            icon={
              <Users
                aria-hidden
                className="size-4"
              />
            }
            value={accommodation.capacity}
            label={
              accommodation.capacity === 1
                ? "huésped"
                : "huéspedes"
            }
          />
        </div>

        <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-muted-foreground">
          {accommodation.hasGarage && (
            <InlineFeature
              icon={
                <Car
                  aria-hidden
                  className="size-3.5"
                />
              }
              text="Cochera"
            />
          )}

          {accommodation.allowsPets && (
            <InlineFeature
              icon={
                <PawPrint
                  aria-hidden
                  className="size-3.5"
                />
              }
              text="Mascotas"
            />
          )}

          {accommodation.distanceToBeach !== null && (
            <InlineFeature
              icon={
                <Waves
                  aria-hidden
                  className="size-3.5"
                />
              }
              text={formatDistance(
                accommodation.distanceToBeach,
              )}
            />
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          <div className="min-w-0">
            {accommodation.pricePerNight !== null ? (
              <>
                <p className="truncate text-2xl font-extrabold tracking-tight text-foreground">
                  {formatPrice(
                    accommodation.pricePerNight,
                    accommodation.currencyCode,
                  )}
                </p>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  por noche
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-extrabold text-foreground">
                  Consultar precio
                </p>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  Contactá al alojamiento
                </p>
              </>
            )}
          </div>

          <Link
            href={publicPath}
            aria-label={`Ver detalles de ${accommodation.name}`}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Ver detalle

            <ArrowRight
              aria-hidden
              className="size-4"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

type CompactFeatureProps = {
  icon: ReactNode;
  value: number;
  label: string;
};

function CompactFeature({
  icon,
  value,
  label,
}: CompactFeatureProps) {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span className="text-primary">
        {icon}
      </span>

      <span className="font-extrabold text-foreground">
        {value}
      </span>

      <span className="text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

type InlineFeatureProps = {
  icon: ReactNode;
  text: string;
};

function InlineFeature({
  icon,
  text,
}: InlineFeatureProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-primary">
        {icon}
      </span>

      {text}
    </span>
  );
}

function formatPrice(
  value: number,
  currencyCode: string,
): string {
  try {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currencyCode} ${new Intl.NumberFormat(
      "es-AR",
    ).format(value)}`;
  }
}

function formatDistance(
  distanceInMeters: number,
): string {
  if (distanceInMeters < 1000) {
    return `${distanceInMeters} m de la playa`;
  }

  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 1,
  }).format(distanceInMeters / 1000)} km de la playa`;
}