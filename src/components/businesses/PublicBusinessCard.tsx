import Link from "next/link";

import { getPublicBusinessPath } from "@/utils/publicEstablishmentPath";
import {
  ArrowUpRight,
  Clock,
  ImageIcon,
  MapPin,
  Store,
} from "lucide-react";

import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";
import { getBusinessOpenStatus } from "@/utils/businessHours";

type PublicBusinessCardProps = {
  business: PublicEstablishment;
};

function getBusinessDescription(
  description: string | null,
): string {
  const normalizedDescription =
    description?.trim();

  if (!normalizedDescription) {
    return "Conocé este negocio y descubrí todo lo que tiene para ofrecer.";
  }

  if (normalizedDescription.length <= 140) {
    return normalizedDescription;
  }

  return `${normalizedDescription
    .slice(0, 137)
    .trimEnd()}...`;
}

export function PublicBusinessCard({
  business,
}: PublicBusinessCardProps) {
  const coverImage =
    business.images.find(
      (image) => image.isCover,
    ) ?? business.images[0];

  const description = getBusinessDescription(
    business.description,
  );

  const openStatus = getBusinessOpenStatus(
    business.businessHours,
  );

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-border/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/10">
      <Link
        href={getPublicBusinessPath(business.citySlug, business.slug)}
        aria-label={`Ver ${business.name}`}
        className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {coverImage ? (
            <img
              src={coverImage.publicUrl}
              alt={
                coverImage.altText ??
                business.name
              }
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-secondary via-white to-muted text-muted-foreground/70">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                <ImageIcon
                  className="size-7"
                  aria-hidden
                />
              </span>

              <span className="mt-3 text-xs font-semibold">
                Sin imágenes
              </span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D2B45]/45 to-transparent" />

          <span className="absolute left-4 top-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-bold text-foreground/80 shadow-sm backdrop-blur-md">
            <Store
              className="size-3.5 shrink-0 text-primary"
              aria-hidden
            />

            <span className="truncate">
              {business.categoryName}
            </span>
          </span>

          <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-white text-primary shadow-md transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-white">
            <ArrowUpRight
              className="size-5"
              aria-hidden
            />
          </span>
        </div>

        <div className="flex h-[230px] flex-col p-5 sm:p-6">
          <div>
            <h2 className="line-clamp-2 text-xl font-black tracking-tight text-foreground transition group-hover:text-primary">
              {business.name}
            </h2>

            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <MapPin
                className="size-4 shrink-0 text-primary"
                aria-hidden
              />

              <span className="truncate">
                {business.address?.trim() || business.cityName}
              </span>
            </div>

            {business.businessHours.length > 0 ? (
              <div className={`mt-2 flex items-center gap-2 text-sm font-bold ${openStatus.isOpen ? "text-emerald-700" : "text-muted-foreground"}`}>
                <Clock className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{openStatus.label}</span>
              </div>
            ) : null}
          </div>

          <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {description}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-4">
            <span className="text-sm font-bold text-primary">
              Ver negocio
            </span>

            <span className="text-xs font-semibold text-muted-foreground/70 transition group-hover:text-muted-foreground">
              Más información
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}