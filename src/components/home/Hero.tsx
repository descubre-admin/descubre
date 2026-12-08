import Image from "next/image";
import type { ReactNode } from "react";

import { HeroContent } from "@/components/home/HeroContent";

export function Hero({ imageUrl = "/images/reta-hero.jpg", children }: { imageUrl?: string | null; children?: ReactNode } = {}) {
  return (
    <section className="relative isolate flex min-h-[560px] flex-col overflow-hidden bg-[#0D2B45] sm:min-h-[620px] lg:min-h-[640px]">
      {imageUrl && <Image
        src={imageUrl}
        unoptimized={imageUrl.startsWith("https://")}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />}

      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0D2B45]/65 via-[#0D2B45]/25 to-[#0D2B45]/75"
        aria-hidden
      />

      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0D2B45]/90 via-[#0D2B45]/55 to-transparent"
        aria-hidden
      />

      <div
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D2B45]/60 to-transparent"
        aria-hidden
      />

      {children ?? <HeroContent />}
    </section>
  );
}
