import Image from "next/image";
import Link from "next/link";
import { MapPin, Store } from "lucide-react";

import type { BusinessFlyerItem } from "@/types/businessFlyer";

export type FlyerBusiness = {
  name: string;
  slug: string;
  address: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  cities: { slug: string } | { slug: string }[] | null;
};

export type FlyerTemplateProps = {
  business: FlyerBusiness;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  items: BusinessFlyerItem[];
  businessHref: string;
};

export function formatFlyerDate(
  value: string | null,
): string | null {
  if (!value) return null;

  const [year, month, day] = value
    .split("-")
    .map(Number);

  if (!year || !month || !day) {
    return value;
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
  })
    .format(new Date(year, month - 1, day))
    .replace(".", "")
    .toUpperCase();
}

export function flyerValidityLabel(
  startsAt: string | null,
  endsAt: string | null,
): string | null {
  const from = formatFlyerDate(startsAt);
  const to = formatFlyerDate(endsAt);

  if (from && to) return `${from} - ${to}`;
  if (from) return `DESDE ${from}`;
  if (to) return `HASTA ${to}`;

  return null;
}

export function flyerDiscountPercent(
  item: BusinessFlyerItem,
): number | null {
  if (
    item.regularPrice === null ||
    item.offerPrice === null ||
    item.regularPrice <= 0 ||
    item.offerPrice >= item.regularPrice
  ) {
    return null;
  }

  return Math.round(
    ((item.regularPrice - item.offerPrice) /
      item.regularPrice) *
      100,
  );
}

function instagramLabel(
  url: string | null,
): string | null {
  if (!url) return null;

  try {
    const parsed = new URL(
      url.startsWith("http")
        ? url
        : `https://${url}`,
    );
    const handle = parsed.pathname
      .split("/")
      .filter(Boolean)[0];

    return handle
      ? `@${handle.replace(/^@/, "")}`
      : "Instagram";
  } catch {
    return url.startsWith("@")
      ? url
      : "Instagram";
  }
}

export function FlyerProductImage({
  item,
  className = "",
}: {
  item: BusinessFlyerItem;
  className?: string;
}) {
  return (
    <div
      className={`relative flex aspect-square items-center justify-center overflow-hidden bg-white ${className}`}
    >
      {item.imageUrl ? (
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          unoptimized
          loading="eager"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
          className="object-contain p-3 sm:p-4"
        />
      ) : (
        <Store
          className="size-9 text-slate-300"
          aria-hidden
        />
      )}
    </div>
  );
}

export function FlyerFooter({
  business,
  businessHref,
  variant,
}: {
  business: FlyerBusiness;
  businessHref: string;
  variant: "classic" | "modern" | "minimal";
}) {
  const instagram = instagramLabel(
    business.instagram_url,
  );

  const colorClass =
    variant === "modern"
      ? "text-white/80"
      : variant === "classic"
        ? "text-[#f4ead0]"
        : "text-[#5c665a]";

  const backgroundClass =
    variant === "modern"
      ? "border-t border-[#ff6a00] bg-[#111111]"
      : variant === "classic"
        ? "bg-[#174d2d]"
        : "border-t border-[#dedfd7] bg-[#f1f0e8]";

  return (
    <footer
      className={`${backgroundClass} px-5 py-5 sm:px-7`}
    >
      <div
        className={`flex flex-col gap-3 text-xs font-medium sm:flex-row sm:items-center sm:justify-between ${colorClass}`}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {business.address ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {business.address}
            </span>
          ) : null}

          {instagram ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="text-xs font-black"
              >
                IG
              </span>
              {instagram}
            </span>
          ) : null}
        </div>

        <Link
          href={businessHref}
          className="font-bold print:hidden"
        >
          Ver comercio en Descubre →
        </Link>
      </div>

      <p
        className={`mt-4 text-center text-[11px] font-semibold ${colorClass}`}
      >
        Creado con{" "}
        <span className="font-black">
          Descubre
        </span>
      </p>
    </footer>
  );
}
