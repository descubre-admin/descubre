import { MapPin } from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { HeroCategories } from "@/components/home/HeroCategories";
import { HeroSearch } from "@/components/home/HeroSearch";
import { Container } from "@/components/layout/Container";

export function HeroContent() {
  return (
    <Container className="relative z-10 flex flex-1 items-end pb-10 pt-24 sm:items-center sm:pb-16 sm:pt-28 lg:py-24">
      <div className="w-full max-w-5xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-sm backdrop-blur-md">
          <MapPin className="size-4 text-[#2CB7B2]" aria-hidden />
          Balneario Reta, Buenos Aires
        </div>

        <div className="mt-6">
          <BrandLogo inverse markClassName="size-12 sm:size-14" textClassName="[&_span:first-child]:text-xl sm:[&_span:first-child]:text-2xl" />
        </div>

        <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Descubrí todo lo que Reta tiene para ofrecer
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
          Encontrá alojamientos, comercios y propuestas locales para disfrutar tu estadía de una manera simple.
        </p>

        <div className="mt-8 max-w-3xl"><HeroSearch /></div>
        <div className="mt-5"><HeroCategories /></div>
      </div>
    </Container>
  );
}
