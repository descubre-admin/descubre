import Image from "next/image";
import Link from "next/link";

import { comboHeading, menuPromotionPath, promotionEndLabel } from "@/lib/menuPromotions";
import { withSchedule } from "@/lib/promotionSchedule";
import type { PublicPromotionListing } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";
import { PromotionCarousel } from "./PromotionCarousel";

/** Colores fijos: la carta puede tener un diseño propio y el modo noche no debe cambiarlos. */
export function MenuPromotions({ promotions, menuId }: { promotions: PublicPromotionListing[]; menuId: string }) {
  if (!promotions.length) return null;
  const single = promotions.length === 1;
  return <PromotionCarousel title={single ? "Promo" : "Promos"}>{promotions.map((promotion, index) => {
    const image = promotion.imageUrl ?? promotion.coverImageUrl;
    const when = withSchedule(promotion, promotionEndLabel(promotion.endsAt));
    // En un combo importa más lo que trae que la descripción breve.
    const combo = promotion.description?.startsWith(comboHeading) ? promotion.description.slice(comboHeading.length).trim() : null;
    const details = combo ?? promotion.shortDescription ?? promotion.description;
    return <li key={promotion.id} className={`shrink-0 snap-start ${single ? "w-full sm:w-96" : "w-[84%] sm:w-80"}`}>
      <Link href={menuPromotionPath(promotion, menuId)} style={{ backgroundColor: "#FFE9B0", color: "#0D2B45" }}
        className="flex h-full flex-col overflow-hidden rounded-3xl focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary">
        {image && <span className="relative block aspect-[16/10] w-full shrink-0" style={{ backgroundColor: "#F2C14E" }}>
          <Image src={image} alt="" fill priority={index === 0} sizes="(max-width: 640px) 84vw, 384px" className="object-cover" />
        </span>}
        <span className="flex flex-1 flex-col gap-1.5 p-4">
          <span className="line-clamp-2 break-words text-xl font-bold leading-tight">{promotion.title}</span>
          {details && <span className="line-clamp-4 whitespace-pre-line break-words" style={{ color: "#4A3D18" }}>{details}</span>}
          <span className="mt-auto flex flex-wrap items-baseline gap-x-2.5 pt-1">
            <strong className="text-3xl font-black">{formatCurrency(promotion.promotionalPrice!, promotion.currencyCode)}</strong>
            {promotion.originalPrice !== null && promotion.originalPrice > promotion.promotionalPrice!
              && <s style={{ color: "#5A4A1E" }}>{formatCurrency(promotion.originalPrice, promotion.currencyCode)}</s>}
          </span>
          {when && <span className="text-sm font-semibold" style={{ color: "#4A3D18" }}>{when}</span>}
        </span>
      </Link>
    </li>;
  })}</PromotionCarousel>;
}
