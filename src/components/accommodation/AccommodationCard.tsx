import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Car,
  ImageIcon,
  MapPin,
  PawPrint,
  Users,
  Waves,
} from "lucide-react";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { bookedSeasonLabel, getBookedSummerSeason } from "@/lib/accommodationSeason";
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

  const bookedSeason = !accommodation.unitCount && accommodation.isAvailable
    ? getBookedSummerSeason(accommodation.blockedPeriods)
    : null;
  const availabilityLabel = bookedSeason
    ? bookedSeasonLabel
    : accommodation.isAvailable ? "Consultar disponibilidad" : "No disponible";

  if (variant === "map") {
    return (
      <article className="group w-full min-w-0 overflow-hidden bg-[#fff] text-left text-[#0d2b45]">
        <Link
          href={publicPath}
          aria-label={`Ver ${accommodation.name}`}
          className="relative block aspect-[2.3] overflow-hidden bg-[#edf5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {accommodation.coverImageUrl ? (
            <Image
              src={accommodation.coverImageUrl}
              alt={accommodation.coverImageAlt || accommodation.name}
              fill
              sizes="(max-width: 372px) calc(100vw - 32px), 340px"
              quality={75}
              className="object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-[#edf5f5]">
              <ImageIcon aria-hidden className="size-8 text-[#127d8b]" />
            </div>
          )}

          {(bookedSeason || !accommodation.isAvailable) && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
              {availabilityLabel}
            </span>
          )}
        </Link>

        <div className="px-4 pb-4 pt-3">
          <Link
            href={publicPath}
            className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <h3 className="line-clamp-2 text-[22px] leading-tight font-extrabold tracking-tight text-[#0d2b45] transition group-hover:text-[#127d8b]">
              {accommodation.name}
            </h3>
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#4a6173]">
            <span className="inline-flex items-center gap-1">
              <Users aria-hidden className="size-3.5 text-[#127d8b]" />
              <strong className="text-[#0d2b45]">{accommodation.capacity}</strong> {accommodation.capacity === 1 ? "huésped" : "huéspedes"}
            </span>
            <span className="inline-flex items-center gap-1">
              <BedDouble aria-hidden className="size-3.5 text-[#127d8b]" />
              <strong className="text-[#0d2b45]">{accommodation.bedrooms}</strong> {accommodation.bedrooms === 1 ? "dormitorio" : "dormitorios"}
            </span>
          </div>

          {accommodation.distanceToBeach !== null && (
            <p className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#127d8b]">
              <Waves aria-hidden className="size-4 shrink-0" />
              {formatDistance(accommodation.distanceToBeach)}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-[#dce5eb] pt-3">
            <div className="min-w-0">
              {accommodation.pricePerNight != null && accommodation.pricePerNight > 0 ? (
                <>
                  <p className="break-words text-2xl leading-none font-extrabold tracking-tight text-[#0d2b45]">
                    {formatPrice(accommodation.pricePerNight, accommodation.currencyCode)}
                  </p>
                  <p className="mt-1 text-xs text-[#4a6173]">por noche</p>
                </>
              ) : (
                <p className="text-sm font-extrabold text-[#0d2b45]">Consultar precio</p>
              )}
            </div>

            <Link
              href={publicPath}
              aria-label={`Ver detalles de ${accommodation.name}`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#127d8b] px-3.5 text-xs font-extrabold text-white! no-underline shadow-sm transition hover:bg-[#0f6c78] hover:text-white! focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#127d8b] focus-visible:ring-offset-2"
            >
              Ver alojamiento
              <ArrowRight aria-hidden className="size-3.5" />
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
            <Image
              src={accommodation.coverImageUrl}
              alt={accommodation.coverImageAlt || accommodation.name}
              fill
              sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) 50vw, 33vw"
              quality={75}
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-secondary via-background to-muted">
              <div className="flex flex-col items-center text-center text-muted-foreground">
                <div className="flex size-14 items-center justify-center rounded-full bg-white/90 text-primary shadow-sm">
                  <ImageIcon aria-hidden className="size-7" />
                </div>
                <p className="mt-3 text-sm font-semibold">Sin imagen de portada</p>
              </div>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <span
            className={[
              "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-extrabold shadow-sm backdrop-blur-md",
              accommodation.isAvailable && !bookedSeason
                ? "bg-emerald-600 text-white"
                : "bg-amber-500 text-white",
            ].join(" ")}
          >
            {availabilityLabel}
          </span>

          <div className="pointer-events-auto">
            <FavoriteButton
              establishmentId={accommodation.id}
              establishmentName={accommodation.name}
              className="size-10 border-white/70 bg-white/95 shadow-md backdrop-blur-md"
            />
          </div>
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
            <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
            <span className="truncate">Reta, Buenos Aires</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border/60 py-3">
          <CompactFeature
            icon={<Users aria-hidden className="size-4" />}
            value={accommodation.capacity}
            label={accommodation.capacity === 1 ? "huésped" : "huéspedes"}
          />

          <CompactFeature
            icon={<BedDouble aria-hidden className="size-4" />}
            value={accommodation.bedrooms}
            label={accommodation.bedrooms === 1 ? "dormitorio" : "dormitorios"}
          />
        </div>

        <div className="mt-3 flex min-h-6 flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-muted-foreground">
          {accommodation.distanceToBeach !== null && (
            <InlineFeature
              icon={<Waves aria-hidden className="size-3.5" />}
              text={formatDistance(accommodation.distanceToBeach)}
            />
          )}

          {accommodation.hasGarage ? (
            <InlineFeature
              icon={<Car aria-hidden className="size-3.5" />}
              text="Cochera"
            />
          ) : accommodation.allowsPets ? (
            <InlineFeature
              icon={<PawPrint aria-hidden className="size-3.5" />}
              text="Mascotas"
            />
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-4 pt-4">
          <div className="min-w-0">
            {accommodation.pricePerNight != null && accommodation.pricePerNight > 0 ? (
              <>
                <p className="truncate text-2xl font-extrabold tracking-tight text-foreground">
                  {formatPrice(accommodation.pricePerNight, accommodation.currencyCode)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">por noche</p>
              </>
            ) : (
              <p className="text-lg font-extrabold text-foreground">Consultar precio</p>
            )}
          </div>

          <Link
            href={publicPath}
            aria-label={`Ver detalles de ${accommodation.name}`}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Ver detalle
            <ArrowRight aria-hidden className="size-4" />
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
      <span className="text-primary">{icon}</span>
      <span className="font-extrabold text-foreground">{value}</span>
      <span className="text-muted-foreground">{label}</span>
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
      <span className="text-primary">{icon}</span>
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
    return `${currencyCode} ${new Intl.NumberFormat("es-AR").format(value)}`;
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
