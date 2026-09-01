import { CalendarDays } from "lucide-react";

import {
  FlyerFooter,
  FlyerProductImage,
  flyerDiscountPercent,
  flyerValidityLabel,
  type FlyerTemplateProps,
} from "@/components/businesses/flyers/FlyerTemplateShared";
import { formatCurrency } from "@/utils/formatCurrency";

export function ClassicFlyer({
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
    <article className="overflow-hidden rounded-[1.8rem] border border-[#d8d0bb] bg-[#f7f0df] shadow-2xl print:rounded-none print:shadow-none">
      <header className="relative overflow-hidden bg-[#174d2d] px-5 py-8 text-white sm:px-9 sm:py-10">
        <div className="absolute -right-14 -top-14 size-52 rounded-full bg-[#d6b76d]/20" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#0c3820]/55" />

        <div className="relative grid gap-7 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#f0d99b]">
              {business.name}
            </p>
            <h1 className="mt-2 font-serif text-5xl font-black italic leading-[0.92] tracking-tight sm:text-7xl">
              {title}
            </h1>
            <div className="mt-5 inline-flex rotate-[-1deg] items-center rounded-md bg-[#efe0b6] px-4 py-2 text-sm font-black uppercase tracking-[0.12em] text-[#174d2d] shadow-sm">
              Productos destacados
            </div>
          </div>

          {validity ? (
            <div className="rounded-xl border border-[#eadfbf] bg-[#f7f0df] px-4 py-3 text-[#174d2d] shadow-lg">
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.12em]">
                <CalendarDays className="size-4" />
                Vigencia
              </div>
              <p className="mt-1 text-sm font-black">
                {validity}
              </p>
            </div>
          ) : null}
        </div>
      </header>

      <section className="px-4 py-7 sm:px-7 sm:py-9">
        <div className="mb-5 flex items-center justify-center gap-3 text-[#174d2d]">
          <span className="h-px w-12 bg-[#174d2d]/45" />
          <h2 className="text-sm font-black uppercase tracking-[0.14em]">
            Ofertas especiales
          </h2>
          <span className="h-px w-12 bg-[#174d2d]/45" />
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
                className="flyer-print-product relative break-inside-avoid overflow-hidden rounded-xl border border-[#ded5c0] bg-[#fffaf0] shadow-sm print:shadow-none"
              >
                {discount ? (
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-[#174d2d] px-2.5 py-1 text-[11px] font-black text-white">
                    -{discount}%
                  </span>
                ) : null}

                <FlyerProductImage item={item} />

                <div className="border-t border-[#ece3d0] p-3 text-center">
                  <h3 className="line-clamp-2 min-h-10 text-xs font-bold leading-5 text-[#17211a] sm:text-sm">
                    {item.name}
                  </h3>
                  {item.regularPrice !== null &&
                  item.offerPrice !== null &&
                  item.offerPrice < item.regularPrice ? (
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#887e69]">
                      Antes{" "}
                      <span className="line-through">
                        {formatCurrency(item.regularPrice, "ARS")}
                      </span>
                    </p>
                  ) : null}
                  <p className="mt-1 text-xl font-black text-[#174d2d] sm:text-2xl">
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
        variant="classic"
      />
    </article>
  );
}
