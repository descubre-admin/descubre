import Image from "next/image";
import Link from "next/link";

import { menuPromotionPath, promotionEndLabel } from "@/lib/menuPromotions";
import { withSchedule } from "@/lib/promotionSchedule";
import type { PublicPromotionListing } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";

/** Colores fijos: la carta puede tener un diseño propio y el modo noche no debe cambiarlos. */
export function MenuPromotions({ promotions, menuId }: { promotions: PublicPromotionListing[]; menuId: string }) {
  if (!promotions.length) return null;
  return <section aria-labelledby="menu-promotions" className="bg-background px-4 py-6">
    <div className="mx-auto max-w-5xl">
      <h2 id="menu-promotions" className="text-xl font-black">{promotions.length === 1 ? "Promo" : "Promos"}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{promotions.map((promotion) => {
        const image = promotion.imageUrl ?? promotion.coverImageUrl;
        const when = withSchedule(promotion, promotionEndLabel(promotion.endsAt));
        return <li key={promotion.id}>
          <Link href={menuPromotionPath(promotion, menuId)} style={{ backgroundColor: "#FFE9B0", color: "#0D2B45" }}
            className="flex h-full min-h-28 gap-3.5 rounded-2xl p-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {image && <span className="relative size-24 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: "#F2C14E" }}>
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            </span>}
            <span className="flex min-w-0 flex-col justify-center gap-1">
              <span className="line-clamp-2 break-words text-lg font-bold leading-tight">{promotion.title}</span>
              <span className="flex flex-wrap items-baseline gap-x-2">
                <strong className="text-2xl font-black">{formatCurrency(promotion.promotionalPrice!, promotion.currencyCode)}</strong>
                {promotion.originalPrice !== null && promotion.originalPrice > promotion.promotionalPrice!
                  && <s className="text-sm" style={{ color: "#5A4A1E" }}>{formatCurrency(promotion.originalPrice, promotion.currencyCode)}</s>}
              </span>
              {(when || promotion.shortDescription) && <span className="line-clamp-2 text-sm" style={{ color: "#4A3D18" }}>{when ?? promotion.shortDescription}</span>}
            </span>
          </Link>
        </li>;
      })}</ul>
    </div>
  </section>;
}
