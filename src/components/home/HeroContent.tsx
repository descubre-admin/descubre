import { HeroCategories } from "@/components/home/HeroCategories";
import { HeroSearch } from "@/components/home/HeroSearch";
import { Container } from "@/components/layout/Container";

export function HeroContent() {
  return (
    <Container className="relative z-10 flex flex-1 items-end pb-12 pt-16 sm:items-center sm:pb-14 sm:pt-20 lg:py-16">
      <div className="w-full max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
          Viví Balneario Reta
        </p>

        <h1 className="mt-4 max-w-4xl text-5xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Tu próxima escapada empieza acá
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
          Encontrá alojamientos, gastronomía,
          comercios, promociones y experiencias
          para disfrutar Reta de una manera diferente.
        </p>

        <HeroSearch />

        <HeroCategories />
      </div>
    </Container>
  );
}