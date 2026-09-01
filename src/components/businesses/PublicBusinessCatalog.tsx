"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { MessageCircle, Navigation, Search, Store, X } from "lucide-react";

import type { BusinessCatalogItem } from "@/types/businessCatalog";
import type { BusinessWhatsappSettings } from "@/types/businessWhatsappSettings";
import { formatCurrency } from "@/utils/formatCurrency";
import { BusinessEventTracker } from "@/components/businesses/BusinessEventTracker";
import { trackPublicBusinessEvent } from "@/lib/businessAnalyticsClient";

type PublicBusinessCatalogProps = {
  establishmentId: string;
  items: BusinessCatalogItem[];
  businessName: string;
  whatsappNumber: string | null;
  whatsappSettings: BusinessWhatsappSettings;
};

type WhatsappIntent = 1 | 2 | 3;

function applyMessageVariables(template: string, businessName: string, itemName: string): string {
  return template.replaceAll("{producto}", itemName).replaceAll("{negocio}", businessName);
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

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function CatalogCard({
  item,
  onContact,
  canContact,
}: {
  item: BusinessCatalogItem;
  onContact: (item: BusinessCatalogItem) => void;
  canContact: boolean;
}) {
  const productDetail = [item.masterBrand, item.masterPresentation].filter(Boolean).join(" · ");

  return (
    <article className="group overflow-hidden rounded-2xl border border-border/70 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md">
      {item.imageUrl ? (
        <div className="relative aspect-square overflow-hidden bg-muted sm:aspect-[4/3]">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
            className="object-cover transition duration-300 group-hover:scale-[1.025]"
          />
        </div>
      ) : (
        <div className="flex aspect-square items-center justify-center bg-secondary/40 text-primary sm:aspect-[4/3]">
          <Store className="size-9" aria-hidden />
        </div>
      )}

      <div className="p-3.5 sm:p-4">
        {item.category ? (
          <p className="mb-1 text-[11px] font-black uppercase tracking-[0.12em] text-primary/80">
            {item.category}
          </p>
        ) : null}

        <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-foreground sm:text-base">
          {item.name}
        </h3>

        {productDetail ? (
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{productDetail}</p>
        ) : null}

        {item.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">
            {item.description}
          </p>
        ) : null}

        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            {item.price !== null ? (
              <p className="text-lg font-black tracking-tight text-foreground sm:text-xl">
                {formatCurrency(item.price, item.currencyCode)}
              </p>
            ) : (
              <p className="text-sm font-semibold text-muted-foreground">Consultar precio</p>
            )}
          </div>

          {canContact ? (
            <button
              type="button"
              onClick={() => onContact(item)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-sm transition hover:bg-primary/90"
              aria-label={`Consultar por ${item.name}`}
              title="Consultar por WhatsApp"
            >
              <MessageCircle className="size-4.5" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function PublicBusinessCatalog({
  establishmentId,
  items,
  businessName,
  whatsappNumber,
  whatsappSettings,
}: PublicBusinessCatalogProps) {
  const [selectedItem, setSelectedItem] = useState<BusinessCatalogItem | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const categories = useMemo(() => {
    const values = Array.from(
      new Set(items.map((item) => item.category?.trim()).filter((value): value is string => Boolean(value))),
    ).sort((a, b) => a.localeCompare(b, "es"));
    return ["Todos", ...values];
  }, [items]);

  const visibleItems = useMemo(() => {
    const query = normalizeSearch(search);

    return items.filter((item) => {
      const matchesCategory = selectedCategory === "Todos" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = normalizeSearch(
        [item.name, item.description, item.masterBrand, item.masterPresentation, item.category]
          .filter(Boolean)
          .join(" "),
      );
      return haystack.includes(query);
    });
  }, [items, search, selectedCategory]);

  if (items.length === 0) return null;

  const openWhatsapp = (intent: WhatsappIntent) => {
    if (!selectedItem) return;

    const template =
      intent === 1
        ? whatsappSettings.option1Message
        : intent === 2
          ? whatsappSettings.option2Message
          : whatsappSettings.option3Message;

    const url = createItemWhatsappUrl(whatsappNumber, businessName, selectedItem.name, template);
    if (!url) return;

    trackPublicBusinessEvent({
      establishmentId,
      eventType: "whatsapp_click",
      catalogItemId: selectedItem.id,
    });
    window.open(url, "_blank", "noopener,noreferrer");
    setSelectedItem(null);
  };

  return (
    <>
      <BusinessEventTracker establishmentId={establishmentId} eventType="catalog_view" />
      <section className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-white shadow-sm">
        <div className="border-b border-border/60 p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Store className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">Catálogo</p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-foreground">
                Productos de {businessName}
              </h2>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Explorá los productos publicados y consultá directamente con el negocio.
          </p>

          <div className="relative mt-5">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar en el catálogo..."
              className="h-12 w-full rounded-xl border border-border bg-background pl-11 pr-4 text-sm font-medium text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              aria-label="Buscar productos"
            />
          </div>

          {categories.length > 1 ? (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-9 shrink-0 rounded-full px-4 text-sm font-bold transition ${
                      active
                        ? "bg-primary text-white shadow-sm"
                        : "border border-border bg-white text-muted-foreground hover:border-primary/25 hover:text-primary"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="p-4 sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">
              {visibleItems.length === 1 ? "1 producto" : `${visibleItems.length} productos`}
            </p>
            {(search || selectedCategory !== "Todos") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("Todos");
                }}
                className="text-sm font-bold text-primary hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {visibleItems.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {visibleItems.map((item) => (
                <CatalogCard key={item.id} item={item} onContact={setSelectedItem} canContact={Boolean(whatsappNumber)} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-muted/25 px-5 py-12 text-center">
              <Search className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
              <h3 className="mt-3 font-bold text-foreground">No encontramos productos</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Probá con otro nombre o cambiá la categoría.
              </p>
            </div>
          )}
        </div>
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

            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">WhatsApp</p>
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
