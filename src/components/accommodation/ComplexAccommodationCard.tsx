import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ImageIcon, MapPin } from "lucide-react";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import type { AccommodationListing } from "@/types/accommodationListing";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";

type ComplexAccommodationCardProps = {
  accommodation: AccommodationListing;
};

export function ComplexAccommodationCard({
  accommodation,
}: ComplexAccommodationCardProps) {
  const publicPath = getPublicEstablishmentPath(
    accommodation.citySlug,
    accommodation.slug,
  );

  const unitCount = accommodation.unitCount ?? 0;
  const maxCapacity = accommodation.maxUnitCapacity ?? null;
  const price = accommodation.minUnitPricePerNight ?? null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-border/70 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg">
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
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-secondary via-background to-muted">
              <ImageIcon aria-hidden className="size-8 text-primary" />
            </div>
          )}
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-slate-950 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
            Complejo
          </span>
        </Link>

        <div className="pointer-events-auto absolute right-3 top-3 z-20">
          <FavoriteButton
            establishmentId={accommodation.id}
            establishmentName={accommodation.name}
            className="size-10 border-white/70 bg-white/95 shadow-md backdrop-blur-md"
          />
        </div>
      </div>

      <Link
        href={publicPath}
        aria-label={`Ver alojamiento ${accommodation.name}`}
        className="flex flex-1 flex-col p-4 text-foreground no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:p-5"
      >
        <h2 className="line-clamp-1 text-lg font-extrabold tracking-tight transition group-hover:text-primary sm:text-xl">
          {accommodation.name}
        </h2>

        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
          <span className="truncate">Reta, Buenos Aires</span>
        </div>

        <p className="mt-3 text-sm font-bold text-foreground">
          {unitCount} {unitCount === 1 ? "unidad" : "unidades"}
          {maxCapacity !== null ? ` · hasta ${maxCapacity} huéspedes` : ""}
        </p>

        <div className="mt-3">
          {price !== null ? (
            <p className="text-base font-extrabold text-foreground">
              Desde <span className="text-primary">{formatPrice(price, accommodation.currencyCode)}</span>
              <span className="font-medium text-muted-foreground"> / noche</span>
            </p>
          ) : (
            <p className="text-base font-extrabold text-foreground">Consultar precio</p>
          )}
        </div>

        <span className="mt-4 inline-flex min-h-9 items-center gap-1.5 self-start text-sm font-extrabold text-primary underline-offset-4 transition group-hover:underline">
          Ver alojamiento
          <ArrowRight aria-hidden className="size-4" />
        </span>
      </Link>
    </article>
  );
}

function formatPrice(value: number, currencyCode: string): string {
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
