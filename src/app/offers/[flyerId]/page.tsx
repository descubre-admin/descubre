import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  ShoppingBasket,
  Sparkles,
  Store,
} from "lucide-react";

import { FlyerPublicActions } from "@/components/businesses/ShareFlyerButton";
import { BusinessEventTracker } from "@/components/businesses/BusinessEventTracker";
import { createClient } from "@/lib/supabase/server";
import { findPublicBusinessFlyerDetail } from "@/repositories/businessFlyerRepository";
import type { BusinessFlyerItem } from "@/types/businessFlyer";
import { formatCurrency } from "@/utils/formatCurrency";

type BusinessRow = {
  name: string;
  slug: string;
  address: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  cities: { slug: string } | { slug: string }[] | null;
};

type TemplateProps = {
  business: BusinessRow;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  items: BusinessFlyerItem[];
  businessHref: string;
};

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short" })
    .format(new Date(year, month - 1, day))
    .replace(".", "")
    .toUpperCase();
}

function validityLabel(startsAt: string | null, endsAt: string | null): string | null {
  const from = formatDate(startsAt);
  const to = formatDate(endsAt);
  if (from && to) return `${from} - ${to}`;
  if (from) return `DESDE ${from}`;
  if (to) return `HASTA ${to}`;
  return null;
}

function discountPercent(item: BusinessFlyerItem): number | null {
  if (
    item.regularPrice === null ||
    item.offerPrice === null ||
    item.regularPrice <= 0 ||
    item.offerPrice >= item.regularPrice
  ) {
    return null;
  }

  return Math.round(((item.regularPrice - item.offerPrice) / item.regularPrice) * 100);
}

function instagramLabel(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    const handle = parsed.pathname.split("/").filter(Boolean)[0];
    return handle ? `@${handle.replace(/^@/, "")}` : "Instagram";
  } catch {
    return url.startsWith("@") ? url : "Instagram";
  }
}

function ProductImage({ item, className = "" }: { item: BusinessFlyerItem; className?: string }) {
  return (
    <div className={`relative flex aspect-square items-center justify-center overflow-hidden bg-white ${className}`}>
      {item.imageUrl ? (
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          unoptimized
          loading="eager"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
          className="object-contain p-3 sm:p-4"
        />
      ) : (
        <Store className="size-9 text-slate-300" aria-hidden />
      )}
    </div>
  );
}

function ClassicTemplate({ business, title, startsAt, endsAt, items, businessHref }: TemplateProps) {
  const validity = validityLabel(startsAt, endsAt);

  return (
    <article className="overflow-hidden rounded-[1.8rem] border border-[#d8d0bb] bg-[#f7f0df] shadow-2xl print:rounded-none print:shadow-none">
      <header className="relative overflow-hidden bg-[#174d2d] px-5 py-8 text-white sm:px-9 sm:py-10">
        <div className="absolute -right-14 -top-14 size-52 rounded-full bg-[#d6b76d]/20" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#0c3820]/55" />
        <div className="relative grid gap-7 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#f0d99b]">{business.name}</p>
            <h1 className="mt-2 font-serif text-5xl font-black italic leading-[0.92] tracking-tight sm:text-7xl">{title}</h1>
            <div className="mt-5 inline-flex rotate-[-1deg] items-center rounded-md bg-[#efe0b6] px-4 py-2 text-sm font-black uppercase tracking-[0.12em] text-[#174d2d] shadow-sm">
              Productos destacados
            </div>
          </div>
          {validity ? (
            <div className="rounded-xl border border-[#eadfbf] bg-[#f7f0df] px-4 py-3 text-[#174d2d] shadow-lg">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.12em]"><CalendarDays className="size-4" /> Vigencia</div>
              <p className="mt-1 text-sm font-black">{validity}</p>
            </div>
          ) : null}
        </div>
      </header>

      <section className="px-4 py-7 sm:px-7 sm:py-9">
        <div className="mb-5 flex items-center justify-center gap-3 text-[#174d2d]">
          <span className="h-px w-12 bg-[#174d2d]/45" />
          <h2 className="text-sm font-black uppercase tracking-[0.14em]">Ofertas especiales</h2>
          <span className="h-px w-12 bg-[#174d2d]/45" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
          {items.map((item) => {
            const discount = discountPercent(item);
            const finalPrice = item.offerPrice ?? item.regularPrice;
            return (
              <article key={item.id} className="flyer-print-product relative break-inside-avoid overflow-hidden rounded-xl border border-[#ded5c0] bg-[#fffaf0] shadow-sm print:shadow-none">
                {discount ? <span className="absolute left-2 top-2 z-10 rounded-full bg-[#174d2d] px-2.5 py-1 text-[11px] font-black text-white">-{discount}%</span> : null}
                <ProductImage item={item} />
                <div className="border-t border-[#ece3d0] p-3 text-center">
                  <h3 className="line-clamp-2 min-h-10 text-xs font-bold leading-5 text-[#17211a] sm:text-sm">{item.name}</h3>
                  {item.regularPrice !== null && item.offerPrice !== null && item.offerPrice < item.regularPrice ? (
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#887e69]">Antes <span className="line-through">{formatCurrency(item.regularPrice, "ARS")}</span></p>
                  ) : null}
                  <p className="mt-1 text-xl font-black text-[#174d2d] sm:text-2xl">{finalPrice !== null ? formatCurrency(finalPrice, "ARS") : "Consultar"}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FlyerFooter business={business} businessHref={businessHref} variant="classic" />
    </article>
  );
}

function ModernTemplate({ business, title, startsAt, endsAt, items, businessHref }: TemplateProps) {
  const validity = validityLabel(startsAt, endsAt);

  return (
    <article className="overflow-hidden rounded-[1.8rem] bg-[#111111] text-white shadow-2xl print:rounded-none print:shadow-none">
      <header className="relative overflow-hidden border-b-2 border-[#ff6a00] px-5 py-8 sm:px-9 sm:py-10">
        <div className="absolute right-[-12%] top-[-55%] h-[230%] w-[44%] rotate-[12deg] bg-[#ff6a00]" />
        <div className="relative grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-xl bg-[#ff6a00] text-white"><ShoppingBasket className="size-6" /></span>
              <p className="text-lg font-black uppercase tracking-[0.1em]">{business.name}</p>
            </div>
            <h1 className="mt-5 text-4xl font-black uppercase leading-none tracking-tight sm:text-6xl">{title}</h1>
            <p className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-white/65">Precios que sorprenden</p>
          </div>
          {validity ? (
            <div className="relative z-10 rounded-xl border border-white/15 bg-black/45 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.12em] text-[#ffad72]"><CalendarDays className="size-4" /> Vigencia</div>
              <p className="mt-1 text-sm font-black text-white">{validity}</p>
            </div>
          ) : null}
        </div>
      </header>

      <section className="px-4 py-7 sm:px-7 sm:py-9">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#ff6a00]" />
          <h2 className="text-sm font-black uppercase tracking-[0.14em]">Imperdibles de la semana</h2>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#ff6a00]" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
          {items.map((item) => {
            const discount = discountPercent(item);
            const finalPrice = item.offerPrice ?? item.regularPrice;
            return (
              <article key={item.id} className="flyer-print-product relative break-inside-avoid overflow-hidden rounded-lg bg-white text-[#171717] shadow-lg print:shadow-none">
                {discount ? <span className="absolute left-0 top-0 z-10 rounded-br-lg bg-[#ff6a00] px-2.5 py-1.5 text-[11px] font-black text-white">-{discount}%</span> : null}
                <ProductImage item={item} />
                <div className="border-t border-slate-100 p-3">
                  <h3 className="line-clamp-2 min-h-10 text-xs font-bold leading-5 sm:text-sm">{item.name}</h3>
                  {item.regularPrice !== null && item.offerPrice !== null && item.offerPrice < item.regularPrice ? (
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">Antes <span className="line-through">{formatCurrency(item.regularPrice, "ARS")}</span></p>
                  ) : null}
                  <p className="mt-1 text-xl font-black text-[#ff5c00] sm:text-2xl">{finalPrice !== null ? formatCurrency(finalPrice, "ARS") : "Consultar"}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FlyerFooter business={business} businessHref={businessHref} variant="modern" />
    </article>
  );
}

function MinimalTemplate({ business, title, startsAt, endsAt, items, businessHref }: TemplateProps) {
  const validity = validityLabel(startsAt, endsAt);

  return (
    <article className="overflow-hidden rounded-[1.8rem] border border-[#d8d8cf] bg-[#fbfaf5] text-[#243126] shadow-xl print:rounded-none print:shadow-none">
      <header className="px-5 py-9 text-center sm:px-9 sm:py-12">
        <Sparkles className="mx-auto size-7 text-[#506545]" />
        <p className="mt-4 text-xl font-medium uppercase tracking-[0.18em] text-[#506545]">{business.name}</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-[#263326] sm:text-5xl">{title}</h1>
        {validity ? (
          <div className="mx-auto mt-6 inline-flex items-center gap-2 border-y border-[#9ba393] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#596256]">
            <CalendarDays className="size-4" /> {validity}
          </div>
        ) : null}
      </header>

      <section className="border-t border-[#dedfd7] px-4 py-8 sm:px-7 sm:py-10">
        <div className="mb-6 flex items-center justify-center gap-4">
          <span className="h-px w-14 bg-[#94a08e]" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#506545]">Selección especial</h2>
          <span className="h-px w-14 bg-[#94a08e]" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
          {items.map((item) => {
            const discount = discountPercent(item);
            const finalPrice = item.offerPrice ?? item.regularPrice;
            return (
              <article key={item.id} className="flyer-print-product relative break-inside-avoid rounded-2xl border border-[#e0e2db] bg-white p-2 text-center shadow-[0_2px_10px_rgba(32,45,32,0.04)] print:shadow-none">
                {discount ? <span className="absolute left-2 top-2 z-10 rounded-full bg-[#506545] px-2.5 py-1 text-[11px] font-semibold text-white">-{discount}%</span> : null}
                <ProductImage item={item} className="rounded-xl" />
                <div className="px-1 pb-2 pt-2">
                  <h3 className="line-clamp-2 min-h-10 text-xs font-medium leading-5 text-[#273228] sm:text-sm">{item.name}</h3>
                  {item.regularPrice !== null && item.offerPrice !== null && item.offerPrice < item.regularPrice ? (
                    <p className="mt-2 text-[10px] uppercase tracking-wide text-[#8a9185]">Antes <span className="line-through">{formatCurrency(item.regularPrice, "ARS")}</span></p>
                  ) : null}
                  <p className="mt-1 text-xl font-semibold text-[#3f5938] sm:text-2xl">{finalPrice !== null ? formatCurrency(finalPrice, "ARS") : "Consultar"}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FlyerFooter business={business} businessHref={businessHref} variant="minimal" />
    </article>
  );
}

function FlyerFooter({
  business,
  businessHref,
  variant,
}: {
  business: BusinessRow;
  businessHref: string;
  variant: "classic" | "modern" | "minimal";
}) {
  const instagram = instagramLabel(business.instagram_url);
  const colorClass = variant === "modern" ? "text-white/80" : variant === "classic" ? "text-[#f4ead0]" : "text-[#5c665a]";
  const backgroundClass = variant === "modern" ? "border-t border-[#ff6a00] bg-[#111111]" : variant === "classic" ? "bg-[#174d2d]" : "border-t border-[#dedfd7] bg-[#f1f0e8]";

  return (
    <footer className={`${backgroundClass} px-5 py-5 sm:px-7`}>
      <div className={`flex flex-col gap-3 text-xs font-medium sm:flex-row sm:items-center sm:justify-between ${colorClass}`}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {business.address ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{business.address}</span> : null}
          {instagram ? <span className="inline-flex items-center gap-1.5"><span aria-hidden className="text-xs font-black">IG</span>{instagram}</span> : null}
        </div>
        <Link href={businessHref} className="font-bold print:hidden">Ver comercio en Descubre →</Link>
      </div>
      <p className={`mt-4 text-center text-[11px] font-semibold ${colorClass}`}>Creado con <span className="font-black">Descubre</span></p>
    </footer>
  );
}

export default async function PublicFlyerPage({ params }: { params: Promise<{ flyerId: string }> }) {
  const { flyerId } = await params;
  const flyer = await findPublicBusinessFlyerDetail(flyerId);
  if (!flyer) notFound();

  const supabase = await createClient();
  const { data: business } = await supabase
    .from("establishments")
    .select("name, slug, address, whatsapp, instagram_url, cities(slug)")
    .eq("id", flyer.establishmentId)
    .single()
    .overrideTypes<BusinessRow, { merge: false }>();

  if (!business) notFound();

  const cityRel = business.cities;
  const citySlug = Array.isArray(cityRel) ? cityRel[0]?.slug : cityRel?.slug;
  const businessHref = citySlug ? `/${citySlug}/businesses/${business.slug}` : "/businesses";

  const templateProps: TemplateProps = {
    business,
    title: flyer.title,
    startsAt: flyer.startsAt,
    endsAt: flyer.endsAt,
    items: flyer.items,
    businessHref,
  };

  return (
    <main className="flyer-print-page min-h-screen bg-[#eef1f3] py-5 sm:py-8 print:min-h-0 print:bg-white print:py-0">
      <BusinessEventTracker establishmentId={flyer.establishmentId} eventType="flyer_view" flyerId={flyer.id} />
      <style>{`
        @page { size: A4 portrait; margin: 8mm; }
        @media print {
          html, body { background: #fff !important; }
          .flyer-print-page { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          .flyer-print-product { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>

      <section className="mx-auto max-w-[1180px] px-3 sm:px-6 print:max-w-none print:p-0">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <Link href={businessHref} className="inline-flex items-center gap-2 text-sm font-bold text-[#0D2B45]">
            <Store className="size-4" />
            {business.name}
          </Link>
          <FlyerPublicActions title={`${flyer.title} · ${business.name}`} />
        </div>

        {flyer.templateKey === "offers" ? (
          <ModernTemplate {...templateProps} />
        ) : flyer.templateKey === "minimal" ? (
          <MinimalTemplate {...templateProps} />
        ) : (
          <ClassicTemplate {...templateProps} />
        )}
      </section>
    </main>
  );
}
