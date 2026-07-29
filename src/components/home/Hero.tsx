import Image from "next/image";

import { HeroContent } from "@/components/home/HeroContent";

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[680px] flex-col overflow-hidden bg-[#0D2B45] sm:min-h-[760px] lg:min-h-[760px]">
      <Image
        src="/images/reta-hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0D2B45]/80 via-[#0D2B45]/35 to-[#0D2B45]/90"
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0D2B45]/70 via-[#127D8B]/20 to-transparent"
        aria-hidden="true"
      />

      <div
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0D2B45]/70 to-transparent"
        aria-hidden="true"
      />

      <HeroContent />
    </section>
  );
}