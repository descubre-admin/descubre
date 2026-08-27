"use client";

import { MapPin, MessageCircle, Share2 } from "lucide-react";

import { normalizeWhatsappNumber } from "@/lib/whatsapp";

type Props = {
  name: string;
  whatsapp: string | null;
  instagramUrl: string | null;
  latitude: number | null;
  longitude: number | null;
};

export function ComplexPublicActions({
  name,
  whatsapp,
  instagramUrl,
  latitude,
  longitude,
}: Props) {
  const phone = whatsapp ? normalizeWhatsappNumber(whatsapp) : null;
  const whatsappHref = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hola, vi ${name} en Descubre y quisiera hacer una consulta.`)}`
    : null;
  const mapsHref =
    latitude !== null && longitude !== null
      ? `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
      : null;
  const instagramHref = normalizeInstagram(instagramUrl);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: `Mirá ${name} en Descubre`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      window.alert("Link copiado");
    } catch {
      // The user may cancel the native share sheet.
    }
  }

  const base =
    "inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-border bg-background px-2.5 text-[11px] font-extrabold text-foreground shadow-sm transition hover:border-primary/35 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:flex-none sm:gap-2 sm:px-4 sm:text-sm";

  return (
    <div className="mt-4 sm:mt-5">
      <div className="flex gap-2 sm:flex-wrap sm:gap-2.5">
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className={`${base} border-emerald-500 bg-emerald-500 text-white shadow-md hover:border-emerald-600 hover:bg-emerald-600 hover:text-white`}
          >
            <MessageCircle className="size-4 shrink-0" aria-hidden />
            <span>WhatsApp</span>
          </a>
        ) : null}

        {mapsHref ? (
          <a href={mapsHref} target="_blank" rel="noreferrer" className={base}>
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
            <span>Cómo llegar</span>
          </a>
        ) : null}

        {instagramHref ? (
          <a
            href={instagramHref}
            target="_blank"
            rel="noreferrer"
            className={base}
          >
            <InstagramIcon />
            <span>Instagram</span>
          </a>
        ) : null}

        <button type="button" onClick={share} className={`${base} hidden sm:inline-flex`}>
          <Share2 className="size-4 shrink-0 text-primary" aria-hidden />
          <span>Compartir</span>
        </button>
      </div>
    </div>
  );
}

function InstagramIcon() {
  return (
    <svg
      className="size-4 text-primary"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function normalizeInstagram(value: string | null) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "").replace(/^instagram\.com\//i, "");
  return `https://instagram.com/${handle}`;
}
