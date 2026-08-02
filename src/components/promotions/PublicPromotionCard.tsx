import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  Percent,
  Sparkles,
} from "lucide-react";

import type { PublicPromotionListing } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";

type PublicPromotionCardProps = {
  promotion: PublicPromotionListing;
};

const MILLISECONDS_PER_DAY =
  24 * 60 * 60 * 1000;

const dateFormatter =
  new Intl.DateTimeFormat(
    "es-AR",
    {
      day: "numeric",
      month: "short",
      timeZone:
        "America/Argentina/Buenos_Aires",
    },
  );

function parseDate(
  value: string | null,
): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(
    date.getTime(),
  )
    ? null
    : date;
}

function formatPromotionEndDate(
  value: string | null,
): string | null {
  const date = parseDate(value);

  return date
    ? dateFormatter.format(date)
    : null;
}

function getDaysRemaining(
  endsAt: string | null,
): number | null {
  const endDate =
    parseDate(endsAt);

  if (!endDate) {
    return null;
  }

  const now = new Date();

  return Math.ceil(
    (endDate.getTime() -
      now.getTime()) /
      MILLISECONDS_PER_DAY,
  );
}

function getUrgencyLabel(
  endsAt: string | null,
): string | null {
  const daysRemaining =
    getDaysRemaining(endsAt);

  if (daysRemaining === null) {
    return null;
  }

  if (daysRemaining <= 0) {
    return "Termina hoy";
  }

  if (daysRemaining === 1) {
    return "Termina mañana";
  }

  if (daysRemaining <= 3) {
    return `Últimos ${daysRemaining} días`;
  }

  return null;
}

function isNewPromotion(
  createdAt: string,
): boolean {
  const createdDate =
    new Date(createdAt);

  if (
    Number.isNaN(
      createdDate.getTime(),
    )
  ) {
    return false;
  }

  const ageInDays =
    (Date.now() -
      createdDate.getTime()) /
    MILLISECONDS_PER_DAY;

  return (
    ageInDays >= 0 &&
    ageInDays <= 7
  );
}

function createWhatsappUrl(
  whatsapp: string | null,
  promotionTitle: string,
  businessName: string,
): string | null {
  if (!whatsapp?.trim()) {
    return null;
  }

  const phoneNumber =
    whatsapp.replace(/\D/g, "");

  if (!phoneNumber) {
    return null;
  }

  const message =
    encodeURIComponent(
      `Hola, vi la promoción "${promotionTitle}" de ${businessName} en Descubre y quisiera consultar.`,
    );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}

export function PublicPromotionCard({
  promotion,
}: PublicPromotionCardProps) {
  const isAccommodation =
    promotion.categorySlug ===
    "accommodations";

  const establishmentUrl =
    isAccommodation
      ? `/${promotion.citySlug}/establishments/${promotion.businessSlug}`
      : `/${promotion.citySlug}/businesses/${promotion.businessSlug}`;

  const establishmentLabel =
    isAccommodation
      ? "Ver alojamiento"
      : "Ver negocio";

  const displayImageUrl =
    promotion.imageUrl ??
    promotion.coverImageUrl;

  const displayImageAlt =
    promotion.imageAlt ??
    promotion.coverImageAlt ??
    promotion.title;

  const endDate =
    formatPromotionEndDate(
      promotion.endsAt,
    );

  const urgencyLabel =
    getUrgencyLabel(
      promotion.endsAt,
    );

  const isNew =
    isNewPromotion(
      promotion.createdAt,
    );

  const whatsappUrl =
    createWhatsappUrl(
      promotion.businessWhatsapp,
      promotion.title,
      promotion.businessName,
    );

  const promotionalPrice =
    promotion.promotionalPrice;

  const originalPrice =
    promotion.originalPrice;

  const hasPromotionalPrice =
    promotionalPrice !== null;

  const hasDiscount =
    promotion.discountPercentage !==
      null &&
    promotion.discountPercentage > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
      <Link
        href={establishmentUrl}
        className="block"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {displayImageUrl ? (
            <Image
              src={displayImageUrl}
              alt={displayImageAlt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
              <Building2
                className="size-12"
                aria-hidden
              />

              <span className="text-sm font-semibold">
                Imagen no disponible
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/20" />

          <div className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-4">
            <div className="flex flex-wrap gap-2">
              {promotion.isFeatured && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-black uppercase tracking-wide text-white shadow-lg">
                  <Sparkles
                    className="size-3.5"
                    aria-hidden
                  />

                  Destacada
                </span>
              )}

              {isNew && (
                <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-primary shadow-lg backdrop-blur">
                  Nueva
                </span>
              )}
            </div>

            {hasDiscount && (
              <span className="inline-flex items-center gap-1 rounded-2xl bg-amber-400 px-3 py-2 text-sm font-black text-amber-950 shadow-lg">
                <Percent
                  className="size-4"
                  aria-hidden
                />

                {
                  promotion.discountPercentage
                }
                % OFF
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">
              {
                promotion.categoryName
              }
            </p>

            <h2 className="mt-2 text-2xl font-black leading-tight tracking-tight">
              {promotion.title}
            </h2>

            <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-white/90">
              <Building2
                className="size-4 shrink-0"
                aria-hidden
              />

              <span className="truncate">
                {
                  promotion.businessName
                }
              </span>
            </div>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex-1">
          {urgencyLabel && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-red-700">
              <Clock3
                className="size-4"
                aria-hidden
              />

              {urgencyLabel}
            </div>
          )}

          {promotion.shortDescription ? (
            <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
              {
                promotion.shortDescription
              }
            </p>
          ) : promotion.description ? (
            <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
              {
                promotion.description
              }
            </p>
          ) : null}

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-start gap-2 text-muted-foreground">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />

              <span>
                {promotion.businessAddress?.trim()
                  ? `${promotion.businessAddress}, ${promotion.cityName}`
                  : promotion.cityName}
              </span>
            </div>

            {endDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays
                  className="size-4 shrink-0 text-primary"
                  aria-hidden
                />

                <span>
                  Válida hasta el{" "}
                  {endDate}
                </span>
              </div>
            )}
          </div>

          {hasPromotionalPrice && (
            <div className="mt-5 rounded-2xl bg-secondary/60 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                Precio promocional
              </p>

              <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-1">
                {originalPrice !==
                  null && (
                  <span className="pb-1 text-sm font-semibold text-muted-foreground line-through">
                    {formatCurrency(
                      originalPrice,
                    )}
                  </span>
                )}

                <span className="text-3xl font-black tracking-tight text-foreground">
                  {formatCurrency(
                    promotionalPrice,
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-3 border-t border-border/70 pt-5">
          <Link
            href={establishmentUrl}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {establishmentLabel}

            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-bold text-foreground transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <MessageCircle
                className="size-4"
                aria-hidden
              />

              Consultar promoción
            </a>
          )}
        </div>
      </div>
    </article>
  );
}