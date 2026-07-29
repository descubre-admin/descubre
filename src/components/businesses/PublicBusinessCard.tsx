import Link from "next/link";
import {
  ArrowUpRight,
  ImageIcon,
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

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl hover:shadow-slate-200/70">
      <Link
        href={`/businesses/${business.slug}`}
        aria-label={`Ver ${business.name}`}
        className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-600"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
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
            <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-slate-100 text-slate-400">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                <ImageIcon
                  className="size-7"
                  aria-hidden="true"
                />
              </span>

              <span className="mt-3 text-xs font-semibold">
                Sin imágenes
              </span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/45 to-transparent" />

          <span className="absolute left-4 top-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur-md">
            <Store
              className="size-3.5 shrink-0 text-sky-700"
              aria-hidden="true"
            />

            <span className="truncate">
              {business.categoryName}
            </span>
          </span>

          <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-white text-sky-700 shadow-md transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-sky-600 group-hover:text-white">
            <ArrowUpRight
              className="size-5"
              aria-hidden="true"
            />
          </span>
        </div>

        <div className="flex h-[230px] flex-col p-5 sm:p-6">
          <div>
            <h2 className="line-clamp-2 text-xl font-black tracking-tight text-slate-950 transition group-hover:text-sky-700">
              {business.name}
            </h2>

            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-500">
              <MapPin
                className="size-4 shrink-0 text-sky-600"
                aria-hidden="true"
              />

              <span className="truncate">
                {business.cityName}
              </span>
            </div>
          </div>

          <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
            {description}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-bold text-sky-700">
              Ver negocio
            </span>

            <span className="text-xs font-semibold text-slate-400 transition group-hover:text-slate-600">
              Más información
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}