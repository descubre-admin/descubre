import { ChevronLeft, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { promotionEndLabel, publicPromotionPath } from "@/lib/menuPromotions";
import { getSiteUrl } from "@/lib/siteUrl";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";
import { isWithinSchedule, withSchedule } from "@/lib/promotionSchedule";
import type { PublicPromotionListing } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";
import { SharePromotionButton } from "./SharePromotionButton";

export function PromotionDetail({ promotion, back, canOrder = true, takeaway = false }: {
  promotion: PublicPromotionListing;
  back: { href: string; label: string };
  /** En la carta del salón el cliente ya está en el local: se la pide al mozo. */
  canOrder?: boolean;
  takeaway?: boolean;
}) {
  const image = promotion.imageUrl ?? promotion.coverImageUrl;
  const when = withSchedule(promotion, promotionEndLabel(promotion.endsAt));
  const validNow = isWithinSchedule(promotion);
  const price = promotion.promotionalPrice === null ? null : formatCurrency(promotion.promotionalPrice, promotion.currencyCode);
  const original = promotion.originalPrice !== null && promotion.originalPrice > (promotion.promotionalPrice ?? 0)
    ? formatCurrency(promotion.originalPrice, promotion.currencyCode) : null;
  const phone = canOrder && promotion.businessWhatsapp ? normalizeWhatsappNumber(promotion.businessWhatsapp) : "";
  const path = publicPromotionPath(promotion);
  const message = [
    `¡Hola! Vi en Descubre la promo «${promotion.title}»${price ? ` a ${price}` : ""}.`,
    takeaway && validNow ? "Quiero pedirla para llevar." : "¿Sigue disponible?",
    new URL(path, getSiteUrl()).href,
  ].join("\n\n");

  return <article className="mx-auto max-w-2xl pb-10">
    <Link href={back.href} className="inline-flex min-h-12 items-center gap-1.5 px-4 font-bold text-primary">
      <ChevronLeft className="size-5" aria-hidden="true" />{back.label}
    </Link>
    {image && <div className="relative aspect-[4/3] overflow-hidden bg-muted sm:rounded-2xl">
      <Image src={image} alt={promotion.imageUrl ? promotion.imageAlt ?? promotion.title : promotion.coverImageAlt} fill priority
        sizes="(max-width: 672px) 100vw, 672px" className="object-contain" />
    </div>}
    <div className="space-y-5 px-4 pt-6">
      <div>
        <h1 className="break-words text-3xl font-black leading-tight tracking-tight">{promotion.title}</h1>
        <p className="mt-2 text-muted-foreground">{promotion.businessName}{promotion.businessAddress ? ` · ${promotion.businessAddress}` : ""}</p>
      </div>
      {price && <p className="flex flex-wrap items-baseline gap-x-3">
        <strong className="text-4xl font-black">{price}</strong>
        {original && <s className="text-lg text-muted-foreground">{original}</s>}
      </p>}
      {when && <p className="font-semibold">{when}</p>}
      {!validNow && <p className="rounded-2xl bg-secondary p-4 font-semibold text-secondary-foreground">En este momento no está disponible. Fijate los días y el horario.</p>}
      {[promotion.shortDescription, promotion.description].map((text, index) => text
        && <p key={index} className="whitespace-pre-line break-words leading-7">{text}</p>)}
      {promotion.termsAndConditions && <div>
        <h2 className="font-bold">Condiciones</h2>
        <p className="mt-1 whitespace-pre-line break-words text-muted-foreground">{promotion.termsAndConditions}</p>
      </div>}
      <div className="space-y-2.5 pt-2">
        {phone && <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
          style={{ backgroundColor: "#0B6B3A" }}
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 text-lg font-bold text-white">
          <MessageCircle className="size-5" aria-hidden="true" />{takeaway && validNow ? "Pedir por WhatsApp" : "Consultar por WhatsApp"}
        </a>}
        {!canOrder && validNow && <p className="rounded-2xl bg-secondary p-4 text-center font-semibold text-secondary-foreground">Pedísela a quien te atiende.</p>}
        <SharePromotionButton title={`${promotion.title} · ${promotion.businessName}`} path={path} />
      </div>
    </div>
  </article>;
}

export function PromotionEnded({ back }: { back: { href: string; label: string } }) {
  return <section className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
    <h1 className="text-2xl font-black">Esta promo ya no está disponible</h1>
    <p className="text-muted-foreground">Puede haber terminado o el negocio la pausó.</p>
    <Link href={back.href} className="inline-flex min-h-12 items-center rounded-2xl bg-primary px-6 font-bold text-primary-foreground">{back.label}</Link>
  </section>;
}
