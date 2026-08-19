"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  MessageCircle,
  Navigation,
  Store,
  X,
} from "lucide-react";

import type { BusinessCatalogItem } from "@/types/businessCatalog";
import type { BusinessWhatsappSettings } from "@/types/businessWhatsappSettings";
import { formatCurrency } from "@/utils/formatCurrency";

type PublicBusinessCatalogProps = {
  items: BusinessCatalogItem[];
  businessName: string;
  whatsappNumber: string | null;
  whatsappSettings: BusinessWhatsappSettings;
};

type WhatsappIntent = 1 | 2 | 3;

function applyMessageVariables(
  template: string,
  businessName: string,
  itemName: string,
): string {
  return template
    .replaceAll("{producto}", itemName)
    .replaceAll("{negocio}", businessName);
}

function createItemWhatsappUrl(
  whatsappNumber: string | null,
  businessName: string,
  itemName: string,
  template: string,
): string | null {
  if (!whatsappNumber) return null;

  const message = applyMessageVariables(template, businessName, itemName);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function CatalogCard({
  item,
  onContact,
  carousel = false,
}: {
  item: BusinessCatalogItem;
  onContact: (item: BusinessCatalogItem) => void;
  carousel?: boolean;
}) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border border-border/70 bg-background/30 transition hover:-translate-y-0.5 hover:shadow-md ${
        carousel
          ? "w-[84%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] xl:w-[calc(33.333%-0.7rem)]"
          : ""
      }`}
    >
      {item.imageUrl ? (
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 84vw, (max-width: 1280px) 45vw, 30vw"
            className="object-cover transition duration-300 hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-secondary/45 text-primary">
          <Store className="size-10" aria-hidden />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold leading-5 text-foreground">{item.name}</h3>
          {item.price !== null ? (
            <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-sm font-black text-primary">
              {formatCurrency(item.price, "ARS")}
            </span>
          ) : null}
        </div>

        {item.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {item.description}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => onContact(item)}
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
        >
          <MessageCircle className="size-4" aria-hidden />
          Contactar por WhatsApp
        </button>
      </div>
    </article>
  );
}

export function PublicBusinessCatalog({
  items,
  businessName,
  whatsappNumber,
  whatsappSettings,
}: PublicBusinessCatalogProps) {
  const [expanded, setExpanded] = useState(false);
  const [selectedItem, setSelectedItem] = useState<BusinessCatalogItem | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollCarousel = (direction: -1 | 1) => {
    const container = carouselRef.current;
    if (!container) return;

    container.scrollBy({
      left: direction * Math.max(container.clientWidth * 0.82, 280),
      behavior: "smooth",
    });
  };

  const openWhatsapp = (intent: WhatsappIntent) => {
    if (!selectedItem) return;

    const template =
      intent === 1
        ? whatsappSettings.option1Message
        : intent === 2
          ? whatsappSettings.option2Message
          : whatsappSettings.option3Message;

    const url = createItemWhatsappUrl(
      whatsappNumber,
      businessName,
      selectedItem.name,
      template,
    );

    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
    setSelectedItem(null);
  };

  return (
    <>
      <section className="rounded-[1.75rem] border border-border/70 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Store className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                Para descubrir
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                Lo que encontrás acá
              </h2>
            </div>
          </div>

          {!expanded && items.length > 1 ? (
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Ver productos anteriores"
                className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-white text-xl font-bold text-primary transition hover:bg-secondary"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Ver más productos"
                className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-white text-xl font-bold text-primary transition hover:bg-secondary"
              >
                ›
              </button>
            </div>
          ) : null}
        </div>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Algunos productos y servicios destacados de {businessName}.
        </p>

        {expanded ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <CatalogCard
                key={item.id}
                item={item}
                onContact={setSelectedItem}
              />
            ))}
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item) => (
              <CatalogCard
                key={item.id}
                item={item}
                onContact={setSelectedItem}
                carousel
              />
            ))}
          </div>
        )}

        {items.length > 3 ? (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-primary/25 bg-secondary px-5 text-sm font-bold text-primary transition hover:bg-secondary/75"
            >
              {expanded ? "Ver menos" : `Ver todos (${items.length})`}
            </button>
          </div>
        ) : null}
      </section>

      {selectedItem && whatsappNumber ? (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0D2B45]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Contactar por ${selectedItem.name}`}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative w-full max-w-md rounded-[1.75rem] bg-white p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-secondary hover:text-primary"
              aria-label="Cerrar"
            >
              <X className="size-4" aria-hidden />
            </button>

            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
              WhatsApp
            </p>
            <h3 className="mt-2 pr-8 text-2xl font-black tracking-tight text-foreground">
              ¿Qué querés hacer?
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Estás consultando por <strong className="text-foreground">{selectedItem.name}</strong>.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => openWhatsapp(1)}
                className="flex w-full items-center gap-4 rounded-2xl border border-border p-4 text-left transition hover:border-primary/30 hover:bg-secondary/45"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Store className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold text-foreground">{whatsappSettings.option1Label}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">Abrir WhatsApp con este mensaje.</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => openWhatsapp(2)}
                className="flex w-full items-center gap-4 rounded-2xl border border-border p-4 text-left transition hover:border-primary/30 hover:bg-secondary/45"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <MessageCircle className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold text-foreground">{whatsappSettings.option2Label}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">Abrir WhatsApp con este mensaje.</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => openWhatsapp(3)}
                className="flex w-full items-center gap-4 rounded-2xl border border-border p-4 text-left transition hover:border-primary/30 hover:bg-secondary/45"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Navigation className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold text-foreground">{whatsappSettings.option3Label}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">Abrir WhatsApp con este mensaje.</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
