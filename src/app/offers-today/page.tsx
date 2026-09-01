import Image from "next/image";
import Link from "next/link";
import { Flame, Store } from "lucide-react";
import { findPublicTodayOffers } from "@/repositories/publicTodayOffersRepository";
import { formatCurrency } from "@/utils/formatCurrency";

export default async function TodayOffersPage() {
  const offers = await findPublicTodayOffers();
  const categories = Array.from(new Set(offers.map((offer) => offer.category).filter(Boolean)));

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] bg-[#0D2B45] px-6 py-9 text-white sm:px-9">
          <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-white/10"><Flame className="size-5"/></span><p className="text-sm font-black uppercase tracking-[0.18em] text-white/75">Descubre</p></div>
          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">Ofertas de hoy</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">Promociones activas de comercios de la zona, reunidas en un solo lugar.</p>
        </header>

        {categories.length ? <div className="mt-6 flex gap-2 overflow-x-auto pb-2">{categories.map((category) => <span key={category} className="shrink-0 rounded-full border border-border bg-white px-4 py-2 text-sm font-bold text-foreground">{category}</span>)}</div> : null}

        {offers.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {offers.map((offer, index) => {
              const discount = offer.regularPrice && offer.offerPrice < offer.regularPrice
                ? Math.round((1 - offer.offerPrice / offer.regularPrice) * 100) : null;
              return (
                <Link key={offer.id} href={offer.businessHref} className="group overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="relative aspect-square bg-white">
                    {offer.imageUrl ? <Image src={offer.imageUrl} alt={offer.productName} fill unoptimized loading={index < 2 ? "eager" : "lazy"} className="object-contain p-4"/> : <div className="flex size-full items-center justify-center bg-muted"><Store className="size-8 text-primary"/></div>}
                    {discount ? <span className="absolute left-3 top-3 rounded-full bg-[#E24A2A] px-2.5 py-1 text-xs font-black text-white">-{discount}%</span> : null}
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] font-black uppercase tracking-[0.1em] text-primary">{offer.businessName}</p>
                    <h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold leading-5">{offer.productName}</h2>
                    {offer.regularPrice !== null && offer.offerPrice < offer.regularPrice ? <p className="mt-2 text-xs text-muted-foreground line-through">{formatCurrency(offer.regularPrice,"ARS")}</p> : null}
                    <p className="mt-0.5 text-xl font-black text-primary">{formatCurrency(offer.offerPrice,"ARS")}</p>
                    <p className="mt-2 text-[11px] font-semibold text-muted-foreground">Válida hasta {new Date(offer.endsAt).toLocaleDateString("es-AR")}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-3xl border border-dashed border-border bg-white p-10 text-center"><Flame className="mx-auto size-9 text-primary"/><h2 className="mt-4 text-lg font-black">Todavía no hay ofertas activas</h2><p className="mt-2 text-sm text-muted-foreground">Volvé pronto para descubrir nuevas promociones.</p></div>
        )}
      </section>
    </main>
  );
}
