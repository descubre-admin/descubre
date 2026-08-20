import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { createClient } from "@/lib/supabase/server";

type BusinessCTAProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  buttonLabel?: string;
  buttonHref?: string;
};

const benefits = [
  "Una página clara y profesional para tu establecimiento",
  "Consultas directas de personas interesadas",
  "Más visibilidad entre quienes están planificando su estadía",
];

export async function BusinessCTA({
  eyebrow = "Para propietarios y comercios",
  title = "Tu lugar también puede ser parte de Descubre",
  description = "Publicá tu alojamiento o negocio y hacé que más personas conozcan todo lo que tenés para ofrecer en Reta.",
  buttonLabel,
  buttonHref,
}: BusinessCTAProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const resolvedButtonHref =
    buttonHref ??
    (user
      ? "/dashboard/establishments/new"
      : "/register");

  const resolvedButtonLabel =
    buttonLabel ??
    (user
      ? "Crear alojamiento"
      : "Publicar alojamiento");

  return (
    <Section spacing="large">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-[#0D2B45] px-6 py-10 text-white shadow-2xl shadow-[#0D2B45]/15 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
          <div
            className="absolute -right-24 -top-24 size-80 rounded-full bg-[#2CB7B2]/20 blur-3xl"
            aria-hidden
          />

          <div
            className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-[#127D8B]/25 blur-3xl"
            aria-hidden
          />

          <div className="relative grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-[#2CB7B2] ring-1 ring-white/10">
                <Building2
                  className="size-6"
                  aria-hidden
                />
              </div>

              <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-[#2CB7B2]">
                {eyebrow}
              </p>

              <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {title}
              </h2>

              <p className="mt-5 max-w-2xl leading-7 text-white/70">
                {description}
              </p>

              <div className="mt-8">
                <Link
                  href={resolvedButtonHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2CB7B2] px-6 font-semibold text-[#0D2B45] shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#66D7D2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2B45]"
                >
                  {resolvedButtonLabel}

                  <ArrowRight
                    className="size-4"
                    aria-hidden
                  />
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur sm:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-white/50">
                Con Descubre podés
              </p>

              <ul className="mt-6 space-y-5">
                {benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#2CB7B2]/15 text-[#2CB7B2]">
                      <Check
                        className="size-4"
                        aria-hidden
                      />
                    </span>

                    <span className="leading-6 text-white/80">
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