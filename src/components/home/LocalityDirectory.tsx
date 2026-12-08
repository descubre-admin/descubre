import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicBusinessesExplorer } from "@/components/businesses/PublicBusinessesExplorer";
import { PublicServicesExplorer } from "@/components/services/PublicServicesExplorer";
import { getActiveLocalities } from "@/services/localityService";
import { getPublishedBusinesses, getPublishedServices } from "@/services/publicEstablishmentService";

export async function LocalityDirectory({ citySlug, kind }: { citySlug: string; kind: "businesses" | "services" }) {
  const locality = (await getActiveLocalities()).find(({ slug }) => slug === citySlug);
  if (!locality) notFound();

  const isBusiness = kind === "businesses";
  const listings = await (isBusiness ? getPublishedBusinesses(citySlug) : getPublishedServices(citySlug));
  const title = isBusiness ? "Negocios" : "Servicios";

  return <main className="min-h-screen bg-[#f8fafb]">
    {listings.length > 0 ? (isBusiness
      ? <PublicBusinessesExplorer key={citySlug} businesses={listings} localityName={locality.name} />
      : <PublicServicesExplorer key={citySlug} services={listings} localityName={locality.name} />) : (
      <section className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{title} en {locality.name}</h1>
        <div className="rounded-2xl border border-dashed border-border bg-card p-6">
          <p className="text-muted-foreground">Todavía no hay {isBusiness ? "negocios" : "servicios"} publicados en esta localidad.</p>
          <Link href={`/localidades/${encodeURIComponent(citySlug)}`} className="mt-4 inline-block text-sm font-semibold text-primary">
            Volver a {locality.name}
          </Link>
        </div>
      </section>
    )}
  </main>;
}
