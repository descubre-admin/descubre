import {
  CalendarDays,
  Sparkles,
} from "lucide-react";

import {
  FlyerFooter,
  FlyerProductImage,
  flyerDiscountPercent,
  flyerValidityLabel,
  type FlyerTemplateProps,
} from "@/components/businesses/flyers/FlyerTemplateShared";
import { formatCurrency } from "@/utils/formatCurrency";

export function MinimalFlyer({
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
    <article className="overflow-hidden rounded-[1.8rem] border border-[#d8d8cf] bg-[#fbfaf5] text-[#243126] shadow-xl print:rounded-none print:shadow-none">
      <header className="px-5 py-9 text-center sm:px-9 sm:py-12">
        <Sparkles className="mx-auto size-7 text-[#506545]" />
        <p className="mt-4 text-xl font-medium uppercase tracking-[0.18em] text-[#506545]">
          {business.name}
        </p>
        <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-[#263326] sm:text-5xl">
          {title}
        </h1>

        {validity ? (
          <div className="mx-auto mt-6 inline-flex items-center gap-2 border-y border-[#9ba393] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#596256]">
            <CalendarDays className="size-4" />
            {validity}
          </div>
        ) : null}
      </header>

      <section className="border-t border-[#dedfd7] px-4 py-8 sm:px-7 sm:py-10">
        <div className="mb-6 flex items-center justify-center gap-4">
          <span className="h-px w-14 bg-[#94a08e]" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#506545]">
            Selección especial
          </h2>
          <span className="h-px w-14 bg-[#94a08e]" />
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
                className="flyer-print-product relative break-inside-avoid rounded-2xl border border-[#e0e2db] bg-white p-2 text-center shadow-[0_2px_10px_rgba(32,45,32,0.04)] print:shadow-none"
              >
                {discount ? (
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-[#506545] px-2.5 py-1 text-[11px] font-semibold text-white">
                    -{discount}%
                  </span>
                ) : null}

                <FlyerProductImage
                  item={item}
                  className="rounded-xl"
                />

                <div className="px-1 pb-2 pt-2">
                  <h3 className="line-clamp-2 min-h-10 text-xs font-medium leading-5 text-[#273228] sm:text-sm">
                    {item.name}
                  </h3>
                  {item.regularPrice !== null &&
                  item.offerPrice !== null &&
                  item.offerPrice < item.regularPrice ? (
                    <p className="mt-2 text-[10px] uppercase tracking-wide text-[#8a9185]">
                      Antes{" "}
                      <span className="line-through">
                        {formatCurrency(item.regularPrice, "ARS")}
                      </span>
                    </p>
                  ) : null}
                  <p className="mt-1 text-xl font-semibold text-[#3f5938] sm:text-2xl">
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
        variant="minimal"
      />
    </article>
  );
}
