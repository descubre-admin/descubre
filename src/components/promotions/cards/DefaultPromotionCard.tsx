import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ImageIcon,
} from "lucide-react";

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

type DefaultPromotionCardProps = {
  promotion: PublicPromotionListing;
};

export function DefaultPromotionCard({
  promotion,
}: DefaultPromotionCardProps) {
  const isAccommodation =
    promotion.categorySlug ===
    "accommodations";

  const establishmentUrl =
    isAccommodation
      ? `/${promotion.citySlug}/establishments/${promotion.businessSlug}`
      : promotion.categorySlug === "services"
        ? `/${promotion.citySlug}/services/${promotion.businessSlug}`
        : `/${promotion.citySlug}/businesses/${promotion.businessSlug}`;

  const displayImageUrl =
    promotion.imageUrl ??
    promotion.coverImageUrl;

  const displayImageAlt =
    promotion.imageAlt ??
    promotion.coverImageAlt ??
    promotion.title;

  const benefitLabel =
    getBenefitLabel(promotion);

  const periodLabel =
    formatPeriod(promotion);

  return (
    <article className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <Link
        href={establishmentUrl}
        className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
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
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-black/20"
            aria-hidden
          />

          <span className="absolute left-2.5 top-2.5 rounded-lg bg-violet-600 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white shadow-sm">
            {benefitLabel}
          </span>
        </div>

        <div className="p-3">
          <h3 className="line-clamp-2 min-h-9 text-[13px] font-black uppercase leading-[18px] text-[#0D2B45] sm:text-sm">
            {promotion.title}
          </h3>

          <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
            <div className="flex min-w-0 items-center gap-2">
              <Building2
                className="size-3.5 shrink-0 text-slate-400"
                aria-hidden
              />

              <span className="truncate font-medium">
                {promotion.businessName}
              </span>
            </div>

            {periodLabel ? (
              <div className="flex items-center gap-2 text-violet-700">
                <CalendarDays
                  className="size-3.5 shrink-0"
                  aria-hidden
                />

                <span className="truncate font-semibold">
                  {periodLabel}
                </span>
              </div>
            ) : null}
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