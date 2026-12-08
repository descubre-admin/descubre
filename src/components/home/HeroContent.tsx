import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import { TravelerRequestLinks } from "@/components/accommodation/TravelerRequestLinks";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { HeroSearch } from "@/components/home/HeroSearch";
import { Container } from "@/components/layout/Container";

export function HeroContent({ locality }: { locality?: { name: string; province: string; slug: string } } = {}) {
  const place = locality?.name ?? "Reta";
  return (
    <Container className="relative z-10 flex flex-1 items-center py-16 sm:py-20 lg:py-16">
      <div className="w-full max-w-4xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-sm backdrop-blur-md">
          <MapPin className="size-4 text-[#2CB7B2]" aria-hidden />
          {locality ? `${locality.name}, ${locality.province}` : "Balneario Reta, Buenos Aires"}
        </div>

        <div className="mt-4">
          <BrandLogo
            inverse
            showLocality={!locality}
            markClassName="size-10 sm:size-12"
            textClassName="[&_span:first-child]:text-lg sm:[&_span:first-child]:text-xl"
          />
        </div>

        <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
          Encontrá tu alojamiento en {place}
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
          Casas, cabañas y departamentos para disfrutar tu estadía de una manera simple.
        </p>

        <div className="mt-7 max-w-3xl">
          <HeroSearch basePath={locality ? `/localidades/${encodeURIComponent(locality.slug)}/buscar` : undefined} />
          <div className="mt-4"><TravelerRequestLinks inverse citySlug={locality?.slug} /></div>
        </div>

        <Link
          href={locality ? `/localidades/${encodeURIComponent(locality.slug)}/negocios` : "/businesses"}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2B45]"
        >
          Explorar negocios de {place}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </Container>
  );
}
