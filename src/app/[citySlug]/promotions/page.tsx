import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gift } from "lucide-react";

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
  const city = await getActiveCityBySlug(
    citySlug,
  );

  if (!city) {
    return {
      title: "Ciudad no encontrada",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    `Promociones en ${city.name}`;

  const description =
    `Descubrí promociones, descuentos y beneficios de alojamientos, negocios y servicios de ${city.name}.`;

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

  const city = await getActiveCityBySlug(
    citySlug,
  );

  if (!city) {
    notFound();
  }

  const cityPromotions =
    await getPublicPromotions(
      citySlug,
    );

  const cityName = city.name;

  const promotionCount =
    cityPromotions.length;

  return (
    <main className="min-h-screen bg-background">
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
              Cuando los alojamientos, negocios o servicios de{" "}
              {cityName} publiquen nuevos
              beneficios, los vas a
              encontrar en esta sección.
            </p>

            <Link
              href="/businesses"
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
