import Link from "next/link";
import {
  Building2,
  MapPin,
  Store,
} from "lucide-react";

import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";

type PublicBusinessCardProps = {
  business: PublicEstablishment;
};

function getBusinessDescription(
  description: string | null,
): string {
  if (!description?.trim()) {
    return "Conocé este negocio y descubrí todo lo que tiene para ofrecer.";
  }

  const normalizedDescription =
    description.trim();

  if (normalizedDescription.length <= 150) {
    return normalizedDescription;
  }

  return `${normalizedDescription.slice(0, 147).trimEnd()}...`;
}

export function PublicBusinessCard({
  business,
}: PublicBusinessCardProps) {
  const coverImage =
    business.images.find(
      (image) => image.isCover,
    ) ?? business.images[0];

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={`/businesses/${business.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {coverImage ? (
            <img
                src={coverImage.publicUrl}
                alt={coverImage.altText ?? business.name}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition duration-300 group-hover:scale-105"
                />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100">
              <Store
                className="size-14 text-slate-300"
                aria-hidden="true"
              />
            </div>
          )}

          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur">
            <Building2
              className="size-3.5 text-sky-600"
              aria-hidden="true"
            />

            {business.categoryName}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight text-slate-950 transition group-hover:text-sky-700">
                {business.name}
              </h2>

              <div className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-500">
                <MapPin
                  className="size-4 shrink-0 text-sky-600"
                  aria-hidden="true"
                />

                <span className="truncate">
                  {business.cityName}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
            {getBusinessDescription(
              business.description,
            )}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-bold text-sky-700">
              Ver negocio
            </span>

            <span
              aria-hidden="true"
              className="text-lg text-sky-700 transition group-hover:translate-x-1"
            >
              →
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}