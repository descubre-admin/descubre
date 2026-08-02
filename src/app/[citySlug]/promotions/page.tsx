import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Gift,
} from "lucide-react";

import { PublicPromotionsExplorer } from "@/components/promotions/PublicPromotionsExplorer";
import { getActiveCityBySlug } from "@/services/catalogService";
import { getPublicPromotions } from "@/services/promotionService";

type PromotionsPageProps = {
  params: Promise<{
    citySlug: string;
  }>;
};

export async function generateMetadata({
  params,
}: PromotionsPageProps): Promise<Metadata> {
  const { citySlug } = await params;

  const cityName =
    formatCityName(citySlug);

  const title =
    `Promociones en ${cityName} | Descubre`;

  const description =
    `Descubrí promociones, descuentos y beneficios de los comercios de ${cityName}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function PromotionsPage({
  params,
}: PromotionsPageProps) {
  const { citySlug } = await params;

  const [city, cityPromotions] =
    await Promise.all([
      getActiveCityBySlug(
        citySlug,
      ),
      getPublicPromotions(
        citySlug,
      ),
    ]);

  if (!city) {
    notFound();
  }

  const cityName = city.name;

  const promotionCount =
    cityPromotions.length;

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-8 lg:px-8">
          <nav
            aria-label="Navegación"
            className="mb-8"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <ArrowLeft
                className="size-4"
                aria-hidden
              />

              Volver al inicio
            </Link>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Gift
                className="size-7"
                aria-hidden
              />
            </span>

            <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Descubre promociones
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Promociones en{" "}
              {cityName}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              Encontrá descuentos,
              beneficios y oportunidades
              de los comercios de la
              ciudad.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
              Beneficios disponibles
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              {promotionCount === 1
                ? "1 promoción activa"
                : `${promotionCount} promociones activas`}
            </h2>
          </div>

          {promotionCount > 0 ? (
            <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-right">
              Primero mostramos las
              promociones destacadas y
              las próximas a vencer.
            </p>
          ) : null}
        </div>

        {promotionCount > 0 ? (
          <div className="mt-8">
            <PublicPromotionsExplorer
              promotions={
                cityPromotions
              }
            />
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
              <Gift
                className="size-7"
                aria-hidden
              />
            </span>

            <h2 className="mt-5 text-2xl font-black text-foreground">
              Todavía no hay promociones
              activas
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
              Cuando los comercios de{" "}
              {cityName} publiquen nuevos
              beneficios, los vas a
              encontrar en esta sección.
            </p>

            <Link
              href={`/${citySlug}/businesses`}
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Ver negocios
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

function formatCityName(
  citySlug: string,
): string {
  return citySlug
    .split("-")
    .filter(Boolean)
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1),
    )
    .join(" ");
}