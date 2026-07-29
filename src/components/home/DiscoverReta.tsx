import Link from "next/link";
import { ArrowRight, MapPin, Waves } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export function DiscoverReta() {
  return (
    <Section spacing="large" className="bg-white">
      <Container>
        <div className="grid overflow-hidden rounded-[2rem] bg-[#0D2B45] shadow-2xl shadow-[#0D2B45]/15 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="relative min-h-[380px] lg:min-h-[540px]">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-[1.02]"
              style={{ backgroundImage: "url('/images/discover-reta.jpg')" }}
              aria-hidden
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D2B45]/70 via-transparent to-transparent" aria-hidden />
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-[#0D2B45] backdrop-blur">
                <MapPin className="size-4 text-primary" aria-hidden />
                Balneario Reta
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0D2B45]/55 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
                <Waves className="size-4 text-[#2CB7B2]" aria-hidden />
                Costa atlántica
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center px-6 py-12 text-white sm:px-10 sm:py-14 lg:px-14">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#2CB7B2]">Viví el destino</p>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Hay lugares que se visitan y otros que se sienten
            </h2>
            <p className="mt-6 max-w-xl leading-7 text-white/75">
              Playas amplias, atardeceres tranquilos y propuestas locales para disfrutar Reta a tu manera.
            </p>
            <div className="mt-8">
              <Link
                href="/accommodations"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-semibold text-[#0D2B45] transition hover:-translate-y-0.5 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2B45]"
              >
                Encontrar alojamiento
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
