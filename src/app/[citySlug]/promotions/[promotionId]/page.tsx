import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { PromotionDetail, PromotionEnded } from "@/components/promotions/PromotionDetail";
import { promotionBusinessPath, promotionEndLabel, publicPromotionPath } from "@/lib/menuPromotions";
import { withSchedule } from "@/lib/promotionSchedule";
import { findPublicPromotionById } from "@/repositories/promotionRepository";
import { getActiveCityBySlug } from "@/services/catalogService";
import { formatCurrency } from "@/utils/formatCurrency";

type Props = { params: Promise<{ citySlug: string; promotionId: string }> };

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const getPromotion = cache(async (citySlug: string, promotionId: string) => {
  const promotion = uuid.test(promotionId) ? await findPublicPromotionById(promotionId) : null;
  return promotion?.citySlug === citySlug ? promotion : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { citySlug, promotionId } = await params;
  const promotion = await getPromotion(citySlug, promotionId);
  if (!promotion) return { title: "Promo no disponible", robots: { index: false } };
  const title = `${promotion.title} · ${promotion.businessName}`;
  const description = [
    promotion.promotionalPrice !== null && formatCurrency(promotion.promotionalPrice, promotion.currencyCode),
    withSchedule(promotion, promotionEndLabel(promotion.endsAt)),
    promotion.shortDescription,
  ].filter(Boolean).join(" · ") || `Promo de ${promotion.businessName} en ${promotion.cityName}.`;
  const image = promotion.imageUrl ?? promotion.coverImageUrl;
  return {
    title, description,
    alternates: { canonical: publicPromotionPath(promotion) },
    openGraph: { title, description, type: "website", ...(image && { images: [image] }) },
  };
}

export default async function PromotionPage({ params }: Props) {
  const { citySlug, promotionId } = await params;
  const promotion = await getPromotion(citySlug, promotionId);
  if (!promotion) {
    if (!(await getActiveCityBySlug(citySlug))) notFound();
    return <main className="min-h-screen bg-background"><PromotionEnded back={{ href: `/${citySlug}/promotions`, label: "Ver otras promociones" }} /></main>;
  }
  return <main className="min-h-screen bg-background pt-4">
    <PromotionDetail promotion={promotion} back={{ href: promotionBusinessPath(promotion), label: `Ver ${promotion.businessName}` }} />
  </main>;
}
