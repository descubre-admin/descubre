import { HeroContent } from "@/components/home/HeroContent";

export function Hero() {
  return (
    <section className="relative flex min-h-[680px] flex-col overflow-hidden bg-emerald-950 sm:min-h-[720px] lg:min-h-[700px]">      
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('/images/reta-hero.jpg')",
        }}
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-950/20 to-slate-950/75"
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 bg-gradient-to-r from-slate-950/45 via-transparent to-transparent"
        aria-hidden="true"
      />

      <HeroContent />
    </section>
  );
}