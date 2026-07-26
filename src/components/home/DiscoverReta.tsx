import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export function DiscoverReta() {
  return (
    <Section>
      <Container>
        <div className="grid overflow-hidden rounded-[2rem] bg-emerald-950 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-[360px] lg:min-h-[520px]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('/images/discover-reta.jpg')",
              }}
              aria-hidden="true"
            />

            <div
              className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent"
              aria-hidden="true"
            />

            <div className="absolute bottom-6 left-6 right-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-slate-800 backdrop-blur">
                <MapPin className="size-4 text-emerald-700" />
                Balneario Reta
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-200">
              Viví el destino
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Hay lugares que se visitan y otros que se sienten
            </h2>

            <p className="mt-6 max-w-xl leading-7 text-white/80">
              Descubrí playas amplias, atardeceres tranquilos,
              propuestas locales y todo lo que hace especial a
              Balneario Reta.
            </p>

            <div className="mt-8">
              <Link
                href="/accommodations"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-emerald-950 transition hover:bg-emerald-100"
              >
                Ver alojamientos
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}