import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ImageIcon,
  MapPin,
  Store,
} from "lucide-react";

import type { PublicPromotionListing } from "@/types/promotion";

type MobileFeaturedPromotionCardProps = {
  promotion: PublicPromotionListing;
};

export function MobileFeaturedPromotionCard({
  promotion,
}: MobileFeaturedPromotionCardProps) {
  const href =
    promotion.categorySlug === "accommodations"
      ? `/${promotion.citySlug}/establishments/${promotion.businessSlug}`
      : promotion.categorySlug === "services"
        ? `/${promotion.citySlug}/services/${promotion.businessSlug}`
        : `/${promotion.citySlug}/businesses/${promotion.businessSlug}`;

  const imageUrl =
    promotion.imageUrl ??
    promotion.coverImageUrl;

  const imageAlt =
    promotion.imageAlt ??
    promotion.coverImageAlt ??
    promotion.title;

  const locationLabel =
    promotion.businessAddress ??
    promotion.cityName;

  return (
    <article className="h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Link
        href={href}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              quality={75}
              sizes="88vw"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageIcon className="size-7" aria-hidden />
              <span className="text-xs font-semibold">Sin imagen</span>
            </div>
          )}

          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-primary-foreground shadow-sm">
            Promoción
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex min-w-0 items-center gap-3 border-b border-border/70 pb-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <Store className="size-4" aria-hidden />
            </span>

            <div className="min-w-0">
              <p className="truncate text-sm font-black text-foreground">
                {promotion.businessName}
              </p>

              <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{locationLabel}</span>
              </div>
            </div>
          </div>

          <h3 className="mt-3 line-clamp-2 text-base font-black leading-5 text-foreground">
            {promotion.title}
          </h3>

          <div className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-black uppercase tracking-wide text-primary-foreground">
            Ver promoción
            <ArrowRight className="size-4" aria-hidden />
          </div>
        </div>
      </Link>
    </article>
  );
}
