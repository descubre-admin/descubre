import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { findPublicBusinessFlyerDetail } from "@/repositories/businessFlyerRepository";
import { formatCurrency } from "@/utils/formatCurrency";
import { ShareFlyerButton } from "@/components/businesses/ShareFlyerButton";

type BusinessRow = {
  name: string;
  slug: string;
  cities: { slug: string } | { slug: string }[] | null;
};

export default async function PublicFlyerPage({ params }: { params: Promise<{ flyerId: string }> }) {
  const { flyerId } = await params;
  const flyer = await findPublicBusinessFlyerDetail(flyerId);
  if (!flyer) notFound();

  const supabase = await createClient();
  const { data: business } = await supabase
    .from("establishments")
    .select("name, slug, cities(slug)")
    .eq("id", flyer.establishmentId)
    .single()
    .overrideTypes<BusinessRow, { merge: false }>();
  if (!business) notFound();
  const cityRel = business.cities;
  const citySlug = Array.isArray(cityRel) ? cityRel[0]?.slug : cityRel?.slug;
  const businessHref = citySlug ? `/${citySlug}/businesses/${business.slug}` : "/businesses";
  const isOffers = flyer.templateKey === "offers";
  const isMinimal = flyer.templateKey === "minimal";
  const outerClass = isOffers ? "bg-[#F4B400]" : isMinimal ? "bg-white border border-border" : "bg-[#0D2B45]";
  const titleClass = isOffers ? "text-[#B3261E]" : "text-[#0D2B45]";
  const priceClass = isOffers ? "text-[#B3261E]" : "text-primary";

  return (
    <main className="min-h-screen bg-[#F5F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <Link href={businessHref} className="inline-flex items-center gap-2 text-sm font-bold text-[#0D2B45]"><Store className="size-4"/>{business.name}</Link>
          <ShareFlyerButton title={`${flyer.title} · ${business.name}`} />
        </div>
        <div className={`overflow-hidden rounded-[2rem] p-4 shadow-xl sm:p-7 ${outerClass}`}>
          <div className="rounded-[1.5rem] bg-white p-4 sm:p-8">
            <header className="text-center">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">{business.name}</p>
              <h1 className={`mt-2 text-3xl font-black tracking-tight sm:text-5xl ${titleClass}`}>{flyer.title}</h1>
              {(flyer.startsAt || flyer.endsAt) ? <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="size-4"/>{flyer.startsAt ? `Desde ${flyer.startsAt}` : ""}{flyer.startsAt && flyer.endsAt ? " · " : ""}{flyer.endsAt ? `Hasta ${flyer.endsAt}` : ""}</p> : null}
            </header>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {flyer.items.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
                  <div className="relative aspect-square bg-muted">{item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover"/> : <div className="flex size-full items-center justify-center text-primary"><Store className="size-8"/></div>}</div>
                  <div className="p-3 sm:p-4">
                    <h2 className="line-clamp-2 min-h-10 text-sm font-bold leading-5">{item.name}</h2>
                    {item.regularPrice !== null && item.offerPrice !== null && item.offerPrice < item.regularPrice ? <p className="mt-2 text-xs text-muted-foreground line-through">{formatCurrency(item.regularPrice,"ARS")}</p> : null}
                    <p className={`mt-1 text-xl font-black tracking-tight sm:text-2xl ${priceClass}`}>{formatCurrency(item.offerPrice ?? item.regularPrice ?? 0,"ARS")}</p>
                  </div>
                </article>
              ))}
            </div>
            <footer className="mt-8 border-t border-border/60 pt-5 text-center"><Link href={businessHref} className="text-sm font-bold text-primary">Ver comercio en Descubre →</Link></footer>
          </div>
        </div>
      </section>
    </main>
  );
}
