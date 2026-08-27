import Image from "next/image";
import Link from "next/link";
import { Clock3, ImageIcon, MapPin } from "lucide-react";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";
import { getBusinessOpenStatus } from "@/utils/businessHours";
import { getPublicNonAccommodationPath } from "@/utils/publicEstablishmentPath";

type PublicBusinessCardProps = {
  business: PublicEstablishment;
  featured?: boolean;
};

export function PublicBusinessCard({
  business,
  featured = false,
}: PublicBusinessCardProps) {
  const coverImage =
    business.images.find((image) => image.isCover) ?? business.images[0];

  const openStatus = getBusinessOpenStatus(business.businessHours);
  const businessPath = getPublicNonAccommodationPath(
    business.citySlug,
    business.slug,
    business.categorySlug,
  );

  return (
    <article className="group overflow-hidden rounded-[1.35rem] border border-border/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#0D2B45]/10">
      <div className={`relative overflow-hidden bg-muted ${featured ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        <Link
          href={businessPath}
          aria-label={`Ver ${business.name}`}
          className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {coverImage ? (
            <Image
              src={coverImage.publicUrl}
              alt={coverImage.altText ?? business.name}
              fill
              sizes={featured ? "(max-width: 1023px) calc(100vw - 32px), 50vw" : "(max-width: 767px) calc(100vw - 32px), 33vw"}
              quality={75}
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-secondary via-white to-muted text-muted-foreground/70 dark:via-card">
              <ImageIcon className="size-8" aria-hidden />
              <span className="mt-2 text-xs font-semibold">Sin imágenes</span>
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/30 to-transparent" />

        {featured ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
            Destacado
          </span>
        ) : null}

        <FavoriteButton
          establishmentId={business.id}
          establishmentName={business.name}
          className="absolute right-3 top-3 size-10 border-white/60 bg-white/90 shadow-md backdrop-blur"
        />
      </div>

      <div className="p-4 sm:p-5">
        <Link href={businessPath} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <h2 className="line-clamp-1 text-lg font-black tracking-tight text-[#13283f] transition group-hover:text-primary">
            {business.name}
          </h2>
        </Link>

        <p className="mt-1 text-sm font-semibold text-[#a16b43]">
          {business.categoryName}
        </p>

        <div className="mt-3 flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-[#0D2B45]" aria-hidden />
          <span className="truncate">
            {business.address?.trim() || business.cityName}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          {business.businessHours.length > 0 ? (
            <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-muted-foreground">
              <Clock3 className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{openStatus.label}</span>
            </div>
          ) : (
            <span className="text-xs font-semibold text-muted-foreground/70">
              Ver información
            </span>
          )}

          {business.businessHours.length > 0 ? (
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                openStatus.isOpen
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {openStatus.isOpen ? "Abierto" : "Cerrado"}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
