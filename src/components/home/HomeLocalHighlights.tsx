import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, ImageIcon, MapPin, Store } from "lucide-react";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";
import { getPublicNonAccommodationPath } from "@/utils/publicEstablishmentPath";

type HighlightItem = {
  establishment: PublicEstablishment;
  kind: "business" | "service";
};

type HomeLocalHighlightsProps = {
  localityName?: string;
  citySlug?: string;
  businesses: PublicEstablishment[];
  services: PublicEstablishment[];
};

export function HomeLocalHighlights({
  businesses,
  localityName = "Reta",
  citySlug,
  services,
}: HomeLocalHighlightsProps) {
  const items = interleaveHighlights(businesses, services);

  if (items.length === 0) {
    return null;
  }

  return (
    <Section spacing="compact" className="overflow-hidden">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              Descubrí {localityName}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Negocios y servicios destacados
            </h2>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <HeaderLink href={citySlug ? `/localidades/${encodeURIComponent(citySlug)}/negocios` : "/businesses"} label="Negocios" />
            <HeaderLink href={citySlug ? `/localidades/${encodeURIComponent(citySlug)}/servicios` : "/services"} label="Servicios" />
          </div>
        </div>

        <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-6">
          {items.map(({ establishment, kind }) => (
            <LocalHighlightCard
              key={`${kind}-${establishment.id}`}
              establishment={establishment}
              kind={kind}
            />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:hidden">
          <MobileSectionLink href={citySlug ? `/localidades/${encodeURIComponent(citySlug)}/negocios` : "/businesses"} label="Ver negocios" />
          <MobileSectionLink href={citySlug ? `/localidades/${encodeURIComponent(citySlug)}/servicios` : "/services"} label="Ver servicios" />
        </div>
      </Container>
    </Section>
  );
}

function LocalHighlightCard({
  establishment,
  kind,
}: HighlightItem) {
  const coverImage =
    establishment.images.find((image) => image.isCover) ??
    establishment.images[0] ??
    null;

  const href = getPublicNonAccommodationPath(
    establishment.citySlug,
    establishment.slug,
    establishment.categorySlug,
  );

  const location =
    kind === "service" && establishment.serviceDetails?.coverageArea
      ? establishment.serviceDetails.coverageArea
      : establishment.address?.trim() || establishment.cityName;

  return (
    <article className="group w-[72vw] max-w-[260px] shrink-0 snap-start overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:w-auto sm:max-w-none">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Link
          href={href}
          aria-label={`Ver ${establishment.name}`}
          className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {coverImage ? (
            <Image
              src={coverImage.publicUrl}
              alt={coverImage.altText ?? establishment.name}
              fill
              sizes="(max-width: 639px) 72vw, (max-width: 1023px) 50vw, 16vw"
              quality={75}
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-secondary via-white to-muted text-muted-foreground/70 dark:via-card">
              <ImageIcon className="size-7" aria-hidden />
              <span className="mt-2 text-xs font-semibold">Sin imagen</span>
            </div>
          )}
        </Link>

        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0D2B45] shadow-sm backdrop-blur">
          {kind === "business" ? (
            <Store className="size-3" aria-hidden />
          ) : (
            <BriefcaseBusiness className="size-3" aria-hidden />
          )}
          Destacado
        </span>

        <FavoriteButton
          establishmentId={establishment.id}
          establishmentName={establishment.name}
          className="absolute right-2.5 top-2.5 size-9 border-white/60 bg-white/90 shadow-sm backdrop-blur"
        />
      </div>

      <div className="p-3.5">
        <Link
          href={href}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <h3 className="line-clamp-1 text-base font-black tracking-tight text-[#13283f] transition group-hover:text-primary">
            {establishment.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-1 text-xs font-bold text-[#a16b43]">
          {establishment.categoryName}
        </p>

        <div className="mt-2 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{location}</span>
        </div>
      </div>
    </article>
  );
}

function HeaderLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-primary transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {label}
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

function MobileSectionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-3 text-sm font-bold text-foreground shadow-sm transition active:scale-[0.98]"
    >
      {label}
      <ArrowRight className="size-4 text-primary" aria-hidden />
    </Link>
  );
}

function interleaveHighlights(
  businesses: PublicEstablishment[],
  services: PublicEstablishment[],
): HighlightItem[] {
  const items: HighlightItem[] = [];
  const maxLength = Math.max(businesses.length, services.length);

  for (let index = 0; index < maxLength; index += 1) {
    const business = businesses[index];
    const service = services[index];

    if (business) {
      items.push({ establishment: business, kind: "business" });
    }

    if (service) {
      items.push({ establishment: service, kind: "service" });
    }
  }

  return items;
}
