import { MapPin } from "lucide-react";

import { HeroCategories } from "@/components/home/HeroCategories";
import { HeroSearch } from "@/components/home/HeroSearch";
import { Container } from "@/components/layout/Container";

export function HeroContent() {
  return (
    <Container className="relative z-10 flex flex-1 items-end pb-10 pt-20 sm:items-center sm:pb-16 sm:pt-24 lg:py-20">
      <div className="w-full max-w-5xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">
          <MapPin
            className="size-4 text-emerald-300"
            aria-hidden="true"
          />

          Balneario Reta, Buenos Aires
        </div>

        <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Tu próxima escapada empieza en Reta
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
          Encontrá alojamientos, comercios, gastronomía,
          promociones y experiencias para disfrutar el destino
          de una manera simple.
        </p>

        <div className="mt-8 max-w-3xl">
          <HeroSearch />
        </div>

        <HeroCategories />
      </div>
    </Container>
  );
}