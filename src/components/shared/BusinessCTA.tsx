import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

type BusinessCTAProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  buttonLabel?: string;
  buttonHref?: string;
};

const benefits = [
  "Creá una página profesional para tu negocio",
  "Recibí consultas directas por WhatsApp",
  "Llegá a turistas que están buscando en Reta",
];

export function BusinessCTA({
  eyebrow = "Para propietarios y comercios",
  title = "Hacé que más personas descubran tu negocio",
  description = "Publicá tu alojamiento, restaurante o comercio en Descubre y mostrale a cada visitante todo lo que tenés para ofrecer.",
  buttonLabel = "Publicar mi negocio",
  buttonHref = "/dashboard",
}: BusinessCTAProps) {
  return (
    <Section spacing="large">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-16 lg:py-16">
          <div
            className="absolute -right-24 -top-24 size-80 rounded-full bg-emerald-500/15 blur-3xl"
            aria-hidden="true"
          />

          <div
            className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-sky-500/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                <Building2
                  className="size-6"
                  aria-hidden="true"
                />
              </div>

              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
                {eyebrow}
              </p>

              <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {title}
              </h2>

              <p className="mt-5 max-w-2xl leading-7 text-slate-300">
                {description}
              </p>

              <div className="mt-8">
                <Link
                  href={buttonHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 font-semibold text-slate-950 transition hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  {buttonLabel}

                  <ArrowRight
                    className="size-4"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
                Con Descubre podés
              </p>

              <ul className="mt-6 space-y-5">
                {benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
                      <Check
                        className="size-4"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="leading-6 text-slate-200">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}