import type { Metadata } from "next";

import { PromotionDetail, PromotionEnded } from "@/components/promotions/PromotionDetail";
import { isTakeawayMenu, publicMenuPath, publicMenus } from "@/lib/businessMenus";
import { findEstablishmentPublicPromotions } from "@/repositories/promotionRepository";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";

// La versión para buscadores y para compartir es /[ciudad]/promotions/[promoción].
export const metadata: Metadata = { title: "Promo", robots: { index: false } };

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function MenuPromotionPage({ params, searchParams }: {
  params: Promise<{ establishmentId: string; promotionId: string }>;
  searchParams: Promise<{ carta?: string | string[] }>;
}) {
  const { establishmentId, promotionId } = await params;
  const { carta } = await searchParams;
  const valid = uuid.test(establishmentId);
  const [promotions, menus] = valid
    ? await Promise.all([findEstablishmentPublicPromotions(establishmentId), findBusinessMenus(establishmentId)])
    : [[], []];
  const promotion = promotions.find(({ id }) => id === promotionId);
  const shown = publicMenus(menus);
  const menu = shown.find(({ id }) => id === carta) ?? (shown.length === 1 ? shown[0] : undefined);
  const back = { href: publicMenuPath(establishmentId, shown.length > 1 ? menu?.id : undefined), label: "Volver a la carta" };
  const takeaway = !!menu && isTakeawayMenu(menu);

  return <main className="min-h-screen bg-background">
    {promotion
      ? <PromotionDetail promotion={promotion} back={back} takeaway={takeaway} canOrder={takeaway || shown.length < 2} />
      : <PromotionEnded back={back} />}
  </main>;
}
