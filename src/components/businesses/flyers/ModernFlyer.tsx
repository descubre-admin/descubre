import {
  CalendarDays,
  ShoppingBasket,
} from "lucide-react";

import {
  FlyerFooter,
  FlyerProductImage,
  flyerDiscountPercent,
  flyerValidityLabel,
  type FlyerTemplateProps,
} from "@/components/businesses/flyers/FlyerTemplateShared";
import { formatCurrency } from "@/utils/formatCurrency";

export function ModernFlyer({
  business,
  title,
  startsAt,
  endsAt,
  items,
  businessHref,
}: FlyerTemplateProps) {
  const validity = flyerValidityLabel(
    startsAt,
    endsAt,
  );

  return (
    <article className="overflow-hidden rounded-[1.8rem] bg-[#111111] text-white shadow-2xl print:rounded-none print:shadow-none">
      <header className="relative overflow-hidden border-b-2 border-[#ff6a00] px-5 py-8 sm:px-9 sm:py-10">
        <div className="absolute right-[-12%] top-[-55%] h-[230%] w-[44%] rotate-[12deg] bg-[#ff6a00]" />

        <div className="relative grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-xl bg-[#ff6a00] text-white">
                <ShoppingBasket className="size-6" />
              </span>
              <p className="text-lg font-black uppercase tracking-[0.1em]">
                {business.name}
              </p>
            </div>

            <h1 className="mt-5 text-4xl font-black uppercase leading-none tracking-tight sm:text-6xl">
              {title}
            </h1>
            <p className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-white/65">
              Precios que sorprenden
            </p>
          </div>

          {validity ? (
            <div className="relative z-10 rounded-xl border border-white/15 bg-black/45 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.12em] text-[#ffad72]">
                <CalendarDays className="size-4" />
                Vigencia
              </div>
              <p className="mt-1 text-sm font-black text-white">
                {validity}
              </p>
            </div>
          ) : null}
        </div>
      </header>

      <section className="px-4 py-7 sm:px-7 sm:py-9">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#ff6a00]" />
          <h2 className="text-sm font-black uppercase tracking-[0.14em]">
            Imperdibles de la semana
          </h2>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#ff6a00]" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
          {items.map((item) => {
            const discount =
              flyerDiscountPercent(item);
            const finalPrice =
              item.offerPrice ?? item.regularPrice;

            return (
              <article
                key={item.id}
                className="flyer-print-product relative break-inside-avoid overflow-hidden rounded-lg bg-white text-[#171717] shadow-lg print:shadow-none"
              >
                {discount ? (
                  <span className="absolute left-0 top-0 z-10 rounded-br-lg bg-[#ff6a00] px-2.5 py-1.5 text-[11px] font-black text-white">
                    -{discount}%
                  </span>
                ) : null}

                <FlyerProductImage item={item} />

                <div className="border-t border-slate-100 p-3">
                  <h3 className="line-clamp-2 min-h-10 text-xs font-bold leading-5 sm:text-sm">
                    {item.name}
                  </h3>
                  {item.regularPrice !== null &&
                  item.offerPrice !== null &&
                  item.offerPrice < item.regularPrice ? (
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Antes{" "}
                      <span className="line-through">
                        {formatCurrency(item.regularPrice, "ARS")}
                      </span>
                    </p>
                  ) : null}
                  <p className="mt-1 text-xl font-black text-[#ff5c00] sm:text-2xl">
                    {finalPrice !== null
                      ? formatCurrency(finalPrice, "ARS")
                      : "Consultar"}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FlyerFooter
        business={business}
        businessHref={businessHref}
        variant="modern"
      />
    </article>
  );
}
