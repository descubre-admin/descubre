import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ImageIcon,
  MapPin,
  ShoppingBag,
  Store,
} from "lucide-react";

import { publicPromotionPath } from "@/lib/menuPromotions";
import { withSchedule } from "@/lib/promotionSchedule";
import type { PublicPromotionListing } from "@/types/promotion";

const dateFormatter = new Intl.DateTimeFormat(
  "es-AR",
  {
    day: "numeric",
    month: "short",
    timeZone:
      "America/Argentina/Buenos_Aires",
  },
);

type BusinessPromotionCardProps = {
  promotion: PublicPromotionListing;
};

export function BusinessPromotionCard({
  promotion,
}: BusinessPromotionCardProps) {
  const promotionUrl = publicPromotionPath(promotion);

  const displayImageUrl =
    promotion.imageUrl ??
    promotion.coverImageUrl;

  const displayImageAlt =
    promotion.imageAlt ??
    promotion.coverImageAlt ??
    promotion.title;

  const benefitLabel =
    getBenefitLabel(promotion);

  const periodLabel = withSchedule(promotion, formatPeriod(promotion));

  const promotionalPrice =
    formatPromotionPrice(promotion);

  const originalPrice =
    formatOriginalPrice(promotion);

  const description =
    promotion.shortDescription ??
    promotion.description;

  const locationLabel =
    promotion.businessAddress ??
    promotion.cityName;

  return (
    <article className="group h-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <Link
        href={promotionUrl}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[16/11] overflow-hidden bg-slate-100">
          {displayImageUrl ? (
            <Image
              src={displayImageUrl}
              alt={displayImageAlt}
              fill
              quality={75}
              sizes="(max-width: 640px) 82vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-[1.035]"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 dark:from-muted dark:to-card dark:text-muted-foreground">
              <ImageIcon
                className="size-7"
                aria-hidden
              />

              <span className="text-xs font-semibold">
                Sin imagen
              </span>
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/20"
            aria-hidden
          />

          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wide text-white shadow-sm">
            <ShoppingBag
              className="size-3"
              aria-hidden
            />

            {benefitLabel}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <div className="flex min-w-0 items-start gap-2.5 border-b border-slate-100 pb-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Store
                className="size-4"
                aria-hidden
              />
            </span>

            <div className="min-w-0">
              <p className="truncate text-sm font-black uppercase text-[#0D2B45]">
                {promotion.businessName}
              </p>

              <div className="mt-1 flex min-w-0 items-center gap-1 text-[11px] text-slate-500">
                <MapPin
                  className="size-3 shrink-0"
                  aria-hidden
                />

                <span className="truncate">
                  {locationLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3">
            <h3 className="line-clamp-2 min-h-10 text-sm font-black uppercase leading-5 text-[#0D2B45]">
              {promotion.title}
            </h3>

            {description ? (
              <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">
                {description}
              </p>
            ) : null}
          </div>

          <div className="mt-3 rounded-xl bg-emerald-50/70 p-3">
            {promotionalPrice ? (
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    Precio especial
                  </p>

                  <p className="mt-1 text-xl font-black text-[#0D2B45]">
                    {promotionalPrice}
                  </p>
                </div>

                {originalPrice ? (
                  <p className="text-xs font-semibold text-slate-400 line-through">
                    {originalPrice}
                  </p>
                ) : null}
              </div>
            ) : (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  Beneficio
                </p>

                <p className="mt-1 text-xl font-black text-[#0D2B45]">
                  {benefitLabel}
                </p>
              </div>
            )}
          </div>

          {periodLabel ? (
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-600">
              <CalendarDays
                className="size-3.5 shrink-0 text-emerald-600"
                aria-hidden
              />

              <span className="truncate">
                {periodLabel}
              </span>
            </div>
          ) : null}

          <div className="mt-auto pt-4">
            <div className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-black uppercase tracking-wide text-white transition group-hover:bg-emerald-700">
              Ver promoción

              <ArrowRight
                className="size-4"
                aria-hidden
              />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

function getBenefitLabel(
  promotion: PublicPromotionListing,
): string {
  if (
    promotion.discountPercentage !==
      null &&
    promotion.discountPercentage > 0
  ) {
    return `${Math.round(
      promotion.discountPercentage,
    )}% OFF`;
  }

  if (
    promotion.promotionalPrice !== null
  ) {
    return "Precio especial";
  }

  return "Promoción";
}

function formatPromotionPrice(
  promotion: PublicPromotionListing,
): string | null {
  if (
    promotion.promotionalPrice === null
  ) {
    return null;
  }

  return formatPrice(
    promotion.promotionalPrice,
    promotion.currencyCode,
  );
}

function formatOriginalPrice(
  promotion: PublicPromotionListing,
): string | null {
  if (
    promotion.originalPrice === null
  ) {
    return null;
  }

  return formatPrice(
    promotion.originalPrice,
    promotion.currencyCode,
  );
}

function formatPrice(
  price: number,
  currencyCode: string,
): string {
  const currency =
    currencyCode === "USD"
      ? "USD"
      : "$";

  const formattedPrice =
    new Intl.NumberFormat("es-AR", {
      maximumFractionDigits: 0,
    }).format(price);

  return `${currency} ${formattedPrice}`;
}

function formatPeriod(
  promotion: PublicPromotionListing,
): string | null {
  const start =
    formatDate(promotion.startsAt);

  const end =
    formatDate(promotion.endsAt);

  if (start && end) {
    return `${start} – ${end}`;
  }

  if (start) {
    return `Desde ${start}`;
  }

  if (end) {
    return `Hasta ${end}`;
  }

  return null;
}

function formatDate(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return dateFormatter.format(date);
}