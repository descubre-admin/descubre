import { isWithinSchedule } from "@/lib/promotionSchedule";
import type { PublicPromotionListing } from "@/types/promotion";

export const maxPromotionsPerMenu = 10;
export const comboHeading = "Incluye:";

const argentina = { timeZone: "America/Argentina/Buenos_Aires" } as const;
const dayKey = new Intl.DateTimeFormat("en-CA", argentina);
const dayLabel = new Intl.DateTimeFormat("es-AR", { ...argentina, weekday: "long", day: "numeric", month: "long" });

/** «Hasta hoy», «Hasta el domingo 3 de enero» o nada si no tiene fecha de fin. */
export function promotionEndLabel(endsAt: string | null, now = new Date()) {
  if (!endsAt) return null;
  const end = new Date(new Date(endsAt).getTime() - 1); // Las 00:00 de un día son el final del anterior.
  if (Number.isNaN(end.getTime())) return null;
  return dayKey.format(end) === dayKey.format(now) ? "Hasta hoy" : `Hasta el ${dayLabel.format(end).replace(",", "")}`;
}

export function promotionsForMenu(promotions: PublicPromotionListing[], menuId: string) {
  return promotions.filter((promotion) => promotion.promotionalPrice && promotion.menuIds.includes(menuId)
    && isWithinSchedule(promotion))
    .slice(0, maxPromotionsPerMenu);
}

export function menuPromotionPath(promotion: PublicPromotionListing, menuId: string) {
  return `/menu/${promotion.establishmentId}/promo/${promotion.id}?carta=${menuId}`;
}

/** En alojamientos se abre la ficha, que tiene las fechas disponibles. En el resto, la promoción. */
export function publicPromotionPath(promotion: PublicPromotionListing) {
  return promotion.categorySlug === "accommodations"
    ? `/${promotion.citySlug}/establishments/${promotion.businessSlug}#promo-${promotion.id}`
    : `/${promotion.citySlug}/promotions/${promotion.id}`;
}

export function promotionBusinessPath(promotion: PublicPromotionListing) {
  const section = promotion.categorySlug === "accommodations" ? "establishments"
    : promotion.categorySlug === "services" ? "services" : "businesses";
  return `/${promotion.citySlug}/${section}/${promotion.businessSlug}`;
}
