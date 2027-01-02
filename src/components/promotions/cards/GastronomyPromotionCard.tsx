import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock3,
  ImageIcon,
  MapPin,
  Utensils,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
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

type GastronomyPromotionCardProps = {
  promotion: PublicPromotionListing;
};

export function GastronomyPromotionCard({
  promotion,
}: GastronomyPromotionCardProps) {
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

  const priceLabel =
    formatPromotionPrice(promotion);

  const description =
    promotion.shortDescription ??
    promotion.description;

  const locationLabel =
    promotion.businessAddress ??
    promotion.cityName;

  return (
    <Card
      size="sm"
      className="group h-full min-w-0 gap-0 py-0 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
    >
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
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/20"
            aria-hidden
          />

          <Badge className="absolute left-2.5 top-2.5 z-10 h-6 bg-violet-600 px-2.5 text-[10px] font-black uppercase tracking-wide text-white shadow-sm hover:bg-violet-600">
            <Utensils
              data-icon="inline-start"
              aria-hidden
            />

            {benefitLabel}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col">
          <CardHeader className="flex min-w-0 grid-cols-none flex-row items-start gap-2.5 rounded-none border-b border-border/60 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700">
              <Building2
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
          </CardHeader>

          <CardContent className="flex flex-1 flex-col py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 min-h-10 text-sm font-black uppercase leading-5 text-[#0D2B45]">
                  {promotion.title}
                </h3>

                {description ? (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">
                    {description}
                  </p>
                ) : null}
              </div>

              {priceLabel ? (
                <p className="shrink-0 text-right text-lg font-black text-violet-700">
                  {priceLabel}
                </p>
              ) : null}
            </div>

            <div className="mt-3 space-y-2 text-xs text-slate-600">
              {periodLabel ? (
                <div className="flex items-center gap-2">
                  <CalendarDays
                    className="size-3.5 shrink-0 text-violet-600"
                    aria-hidden
                  />

                  <span className="truncate font-semibold">
                    {periodLabel}
                  </span>
                </div>
              ) : null}

              <div className="flex items-center gap-2">
                <Clock3
                  className="size-3.5 shrink-0 text-violet-600"
                  aria-hidden
                />

                <span>
                  Consultar días y horarios
                </span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="mt-auto border-t border-border/60 bg-muted/30 p-3">
            <span
              className={cn(
                buttonVariants({
                  size: "sm",
                }),
                "w-full uppercase",
              )}
            >
              Ver menú

              <ArrowRight
                data-icon="inline-end"
                aria-hidden
              />
            </span>
          </CardFooter>
        </div>
      </Link>
    </Card>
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
    return "Menú especial";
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

  const currency =
    promotion.currencyCode === "USD"
      ? "USD"
      : "$";

  const formattedPrice =
    new Intl.NumberFormat("es-AR", {
      maximumFractionDigits: 0,
    }).format(
      promotion.promotionalPrice,
    );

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