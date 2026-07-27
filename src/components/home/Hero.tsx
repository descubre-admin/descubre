import Image from "next/image";

import { HeroContent } from "@/components/home/HeroContent";

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[660px] flex-col overflow-hidden bg-emerald-950 sm:min-h-[720px] lg:min-h-[700px]">
      <Image
        src="/images/reta-hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/20 to-slate-950/80"
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 bg-gradient-to-r from-slate-950/55 via-slate-950/15 to-transparent"
        aria-hidden="true"
      />

      <div
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/45 to-transparent"
        aria-hidden="true"
      />

      <HeroContent />
    </section>
  );
}