import Image from "next/image";
import Link from "next/link";
import { Flame, Store } from "lucide-react";
import type { PublicTodayOffer } from "@/repositories/publicTodayOffersRepository";
import { formatCurrency } from "@/utils/formatCurrency";

export function HomeTodayOffers({ offers }: { offers: PublicTodayOffer[] }) {
  if (!offers.length) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-primary"><Flame className="size-5" /><p className="text-xs font-black uppercase tracking-[0.16em]">Comercios locales</p></div>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">Ofertas de hoy en Reta</h2>
          <p className="mt-2 text-sm text-muted-foreground">Promociones activas para aprovechar hoy.</p>
        </div>
        <Link href="/offers-today" className="hidden text-sm font-bold text-primary sm:inline">Ver todas →</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {offers.map((offer, index) => {
          const discount = offer.regularPrice && offer.offerPrice < offer.regularPrice
            ? Math.round((1 - offer.offerPrice / offer.regularPrice) * 100)
            : null;
          return (
            <Link key={offer.id} href={offer.businessHref} className="group overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="relative aspect-square bg-white">
                {offer.imageUrl ? (
                  <Image src={offer.imageUrl} alt={offer.productName} fill unoptimized loading={index < 2 ? "eager" : "lazy"} className="object-contain p-3" />
                ) : (
                  <div className="flex size-full items-center justify-center bg-muted"><Store className="size-7 text-primary" /></div>
                )}
                {discount ? <span className="absolute left-2 top-2 rounded-full bg-[#E24A2A] px-2 py-1 text-[11px] font-black text-white">-{discount}%</span> : null}
              </div>
              <div className="p-3">
                <p className="truncate text-[10px] font-black uppercase tracking-[0.08em] text-primary">{offer.businessName}</p>
                <h3 className="mt-1 line-clamp-2 min-h-9 text-xs font-bold leading-[18px] text-foreground sm:text-sm">{offer.productName}</h3>
                {offer.regularPrice !== null && offer.offerPrice < offer.regularPrice ? <p className="mt-2 text-[11px] text-muted-foreground line-through">{formatCurrency(offer.regularPrice,"ARS")}</p> : null}
                <p className="mt-0.5 text-lg font-black text-primary">{formatCurrency(offer.offerPrice,"ARS")}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <Link href="/offers-today" className="mt-5 inline-flex text-sm font-bold text-primary sm:hidden">Ver todas las ofertas →</Link>
    </section>
  );
}
