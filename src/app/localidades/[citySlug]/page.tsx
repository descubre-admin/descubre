import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { FeaturedAccommodations } from "@/components/home/FeaturedAccommodations";
import { FeaturedPromotions } from "@/components/home/FeaturedPromotions";
import { HomeLocalHighlights } from "@/components/home/HomeLocalHighlights";
import { getFeaturedAccommodations } from "@/services/homeService";
import { getPublicPromotions } from "@/services/promotionService";
import { Hero } from "@/components/home/Hero";
import { HeroContent } from "@/components/home/HeroContent";
import { RetaHome } from "@/components/home/RetaHome";
import { getActiveLocalities } from "@/services/localityService";
import { getPublishedAccommodations } from "@/services/accommodationService";
import { getPublishedBusinesses, getPublishedServices } from "@/services/publicEstablishmentService";

type Props = {
  params: Promise<{ citySlug: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
};


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { citySlug } = await params;
  const locality = (await getActiveLocalities()).find((entry) => entry.slug === citySlug);
  return locality ? {
    title: `Descubrí ${locality.name}`,
    description: `Encontrá alojamientos, comercios y servicios en ${locality.name}.`,
    alternates: { canonical: `/localidades/${encodeURIComponent(locality.slug)}` },
  } : {};
}

export default async function LocalityPage({ params, searchParams }: Props) {
  const { citySlug } = await params;
  const localities = await getActiveLocalities();
  const locality = localities.find((entry) => entry.slug === citySlug);
  if (!locality) notFound();

  const { q } = await searchParams;
  const search = (Array.isArray(q) ? q[0] ?? "" : q ?? "").trim();
  if (search) redirect(`/localidades/${encodeURIComponent(citySlug)}/buscar?${new URLSearchParams({ q: search })}`);
  if (citySlug === "reta") return <RetaHome />;
  const [accommodations, businesses, services, featured, promotions] = await Promise.all([
    getPublishedAccommodations(citySlug), getPublishedBusinesses(citySlug), getPublishedServices(citySlug),
    getFeaturedAccommodations(citySlug, 6),
    getPublicPromotions(citySlug, 6),
  ]);
  const featuredIds = new Set(featured.map(({ id }) => id));
  const homeAccommodations = [
    ...featured,
    ...accommodations.filter(({ id }) => !featuredIds.has(id)).map((item) => ({ ...item, cityName: locality.name })),
  ].slice(0, 6);

  return <main className="min-h-screen bg-background">
    <Hero imageUrl={locality.cover_image_url || (citySlug === "reta" ? "/images/reta-hero.jpg" : null)}>
      <HeroContent locality={locality} />
    </Hero>
      <FeaturedAccommodations accommodations={homeAccommodations} localityName={locality.name} href={`/localidades/${encodeURIComponent(citySlug)}/alojamientos`} />
      <HomeLocalHighlights businesses={businesses.slice(0, 3)} services={services.slice(0, 3)} localityName={locality.name} citySlug={citySlug} />
      <FeaturedPromotions promotions={promotions.slice(0, 6)} citySlug={citySlug} localityName={locality.name} />
      {!accommodations.length && !businesses.length && !services.length && !promotions.length && (
        <p className="mx-auto my-8 max-w-6xl px-4 text-muted-foreground sm:px-6">
          Todavía no hay publicaciones en esta localidad.
        </p>
      )}
    </main>;
}
