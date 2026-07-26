import { HeroCategories } from "@/components/home/HeroCategories";
import { HeroSearch } from "@/components/home/HeroSearch";
import { Container } from "@/components/layout/Container";

export function HeroContent() {
  return (
    <Container className="relative z-10 flex flex-1 items-end pb-10 pt-20 sm:items-center sm:pb-16 sm:pt-24 lg:pb-20">
      <div className="w-full max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
          Viví Balneario Reta
        </p>

        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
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