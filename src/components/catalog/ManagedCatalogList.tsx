import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Store,
  Trash2,
} from "lucide-react";

import {
  deleteBusinessCatalogItemAction,
  moveBusinessCatalogItemAction,
  updateBusinessCatalogCategoryAction,
} from "@/actions/businessCatalogActions";
import {
  deactivateCatalogOfferAction,
  saveCatalogOfferAction,
} from "@/actions/businessCatalogOfferActions";
import type { BusinessCatalogItem } from "@/types/businessCatalog";
import type { BusinessCatalogOffer } from "@/types/businessCatalogOffer";
import { formatCurrency } from "@/utils/formatCurrency";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

export function ManagedCatalogList({
  establishmentId,
  items,
  filteredItems,
  groupedItems,
  categories,
  productSearch,
  category,
  offersByItem,
  nowMs,
}: {
  establishmentId: string;
  items: BusinessCatalogItem[];
  filteredItems: BusinessCatalogItem[];
  groupedItems: Array<[string, BusinessCatalogItem[]]>;
  categories: string[];
  productSearch: string;
  category: string;
  offersByItem: Map<string, BusinessCatalogOffer>;
  nowMs: number;
}) {
  return (
    <section>
      <div>
        <h2 className="text-xl font-bold text-foreground">
          Productos y servicios cargados
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {items.length === 1
            ? "1 elemento"
            : `${items.length} elementos`}
        </p>
      </div>

      {items.length > 0 ? (
        <>
          <form
            method="get"
            className="mt-5 rounded-2xl border border-border/70 bg-white p-4 shadow-sm"
          >
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
              <div>
                <label
                  htmlFor="productSearch"
                  className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground"
                >
                  Buscar en mi catálogo
                </label>
                <input
                  id="productSearch"
                  name="productSearch"
                  defaultValue={productSearch}
                  className={inputClass}
                  placeholder="Ej.: coca, yerba, detergente…"
                />
              </div>

              <div>
                <label
                  htmlFor="categoryFilter"
                  className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground"
                >
                  Categoría
                </label>
                <select
                  id="categoryFilter"
                  name="category"
                  defaultValue={category}
                  className={inputClass}
                >
                  <option value="">Todas</option>
                  {categories.map((categoryName) => (
                    <option
                      key={categoryName}
                      value={categoryName}
                    >
                      {categoryName}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="min-h-12 self-end rounded-xl bg-primary px-5 text-sm font-bold text-white"
              >
                Filtrar
              </button>
            </div>

            {productSearch || category ? (
              <Link
                href={`/dashboard/establishments/${establishmentId}/catalog`}
                className="mt-3 inline-flex text-sm font-semibold text-primary"
              >
                Limpiar filtros
              </Link>
            ) : null}
          </form>

          <div className="mt-6 space-y-8">
            {groupedItems.map(
              ([categoryName, categoryItems]) => (
                <section key={categoryName}>
                  <div className="mb-3 flex items-center gap-3">
                    <h3 className="text-base font-black text-foreground">
                      {categoryName}
                    </h3>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
                      {categoryItems.length}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {categoryItems.map((item) => {
                      const index = items.findIndex(
                        (candidate) =>
                          candidate.id === item.id,
                      );
                      const offer = offersByItem.get(item.id);
                      const isCurrent =
                        Boolean(offer?.isActive) &&
                        new Date(
                          offer?.endsAt ?? 0,
                        ).getTime() >= nowMs;

                      return (
                        <article
                          key={item.id}
                          className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm"
                        >
                          {item.imageUrl ? (
                            <div className="relative aspect-[16/10] bg-muted">
                              <Image
                                src={item.imageUrl}
                                alt={item.name}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                              {!item.isActive ? (
                                <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-bold text-white">
                                  Oculto
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <div className="flex aspect-[16/10] items-center justify-center bg-secondary/35 text-primary">
                              <Store
                                className="size-9"
                                aria-hidden
                              />
                            </div>
                          )}

                          <div className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-bold text-foreground">
                                  {item.name}
                                </h3>
                                {item.masterProductId ? (
                                  <span className="mt-1 inline-flex rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-primary">
                                    Producto compartido
                                  </span>
                                ) : null}
                              </div>

                              {item.price !== null ? (
                                <span className="text-sm font-black text-primary">
                                  {formatCurrency(
                                    item.price,
                                    "ARS",
                                  )}
                                </span>
                              ) : null}
                            </div>

                            {item.description ? (
                              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                                {item.description}
                              </p>
                            ) : null}

                            <details className="mt-3 rounded-xl border border-orange-200 bg-orange-50/50">
                              <summary className="cursor-pointer list-none px-3 py-2 text-xs font-black text-orange-700">
                                {isCurrent && offer
                                  ? `🔥 Oferta activa · ${formatCurrency(
                                      offer.offerPrice,
                                      "ARS",
                                    )}`
                                  : "🔥 Crear oferta"}
                              </summary>

                              <form
                                action={saveCatalogOfferAction}
                                className="grid gap-2 border-t border-orange-200 p-3 sm:grid-cols-2"
                              >
                                <input
                                  type="hidden"
                                  name="establishmentId"
                                  value={establishmentId}
                                />
                                <input
                                  type="hidden"
                                  name="catalogItemId"
                                  value={item.id}
                                />

                                <div>
                                  <label className="text-[11px] font-bold text-muted-foreground">
                                    Precio oferta
                                  </label>
                                  <input
                                    name="offerPrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    defaultValue={
                                      offer?.offerPrice ?? ""
                                    }
                                    className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
                                  />
                                </div>

                                <div>
                                  <label className="text-[11px] font-bold text-muted-foreground">
                                    Hasta
                                  </label>
                                  <input
                                    name="endsAt"
                                    type="date"
                                    required
                                    defaultValue={
                                      offer?.endsAt?.slice(
                                        0,
                                        10,
                                      ) ?? ""
                                    }
                                    className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
                                  />
                                </div>

                                <button className="rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white sm:col-span-2">
                                  Guardar oferta
                                </button>
                              </form>

                              {isCurrent ? (
                                <form
                                  action={
                                    deactivateCatalogOfferAction
                                  }
                                  className="px-3 pb-3"
                                >
                                  <input
                                    type="hidden"
                                    name="establishmentId"
                                    value={establishmentId}
                                  />
                                  <input
                                    type="hidden"
                                    name="catalogItemId"
                                    value={item.id}
                                  />
                                  <button className="text-xs font-bold text-red-600">
                                    Desactivar oferta
                                  </button>
                                </form>
                              ) : null}
                            </details>

                            <form
                              action={
                                updateBusinessCatalogCategoryAction
                              }
                              className="mt-3 flex items-center gap-2"
                            >
                              <input
                                type="hidden"
                                name="establishmentId"
                                value={establishmentId}
                              />
                              <input
                                type="hidden"
                                name="itemId"
                                value={item.id}
                              />
                              <input
                                name="categoryOverride"
                                list="business-catalog-categories"
                                maxLength={80}
                                defaultValue={
                                  item.categoryOverride ??
                                  item.category ??
                                  ""
                                }
                                placeholder="Sección"
                                aria-label={`Sección de ${item.name}`}
                                className="min-w-0 flex-1 rounded-lg border border-border bg-background/50 px-3 py-2 text-xs font-semibold text-foreground outline-none focus:border-primary"
                              />
                              <button
                                type="submit"
                                className="rounded-lg border border-primary/20 bg-secondary/50 px-3 py-2 text-xs font-bold text-primary transition hover:bg-secondary"
                              >
                                Guardar
                              </button>
                            </form>

                            <div className="mt-4 flex gap-2">
                              <div className="flex overflow-hidden rounded-lg border border-border">
                                <form
                                  action={
                                    moveBusinessCatalogItemAction
                                  }
                                >
                                  <input
                                    type="hidden"
                                    name="establishmentId"
                                    value={establishmentId}
                                  />
                                  <input
                                    type="hidden"
                                    name="itemId"
                                    value={item.id}
                                  />
                                  <input
                                    type="hidden"
                                    name="direction"
                                    value="up"
                                  />
                                  <button
                                    type="submit"
                                    disabled={index === 0}
                                    aria-label={`Subir ${item.name}`}
                                    className="inline-flex size-10 items-center justify-center text-foreground transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    <ArrowUp
                                      className="size-4"
                                      aria-hidden
                                    />
                                  </button>
                                </form>

                                <form
                                  action={
                                    moveBusinessCatalogItemAction
                                  }
                                  className="border-l border-border"
                                >
                                  <input
                                    type="hidden"
                                    name="establishmentId"
                                    value={establishmentId}
                                  />
                                  <input
                                    type="hidden"
                                    name="itemId"
                                    value={item.id}
                                  />
                                  <input
                                    type="hidden"
                                    name="direction"
                                    value="down"
                                  />
                                  <button
                                    type="submit"
                                    disabled={
                                      index === items.length - 1
                                    }
                                    aria-label={`Bajar ${item.name}`}
                                    className="inline-flex size-10 items-center justify-center text-foreground transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    <ArrowDown
                                      className="size-4"
                                      aria-hidden
                                    />
                                  </button>
                                </form>
                              </div>

                              <Link
                                href={`/dashboard/establishments/${establishmentId}/catalog?edit=${item.id}`}
                                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground transition hover:bg-background"
                              >
                                <Pencil
                                  className="size-4"
                                  aria-hidden
                                />
                                Editar
                              </Link>

                              <form
                                action={
                                  deleteBusinessCatalogItemAction
                                }
                              >
                                <input
                                  type="hidden"
                                  name="establishmentId"
                                  value={establishmentId}
                                />
                                <input
                                  type="hidden"
                                  name="itemId"
                                  value={item.id}
                                />
                                <button
                                  type="submit"
                                  aria-label={`Eliminar ${item.name}`}
                                  className="inline-flex size-10 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50"
                                >
                                  <Trash2
                                    className="size-4"
                                    aria-hidden
                                  />
                                </button>
                              </form>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ),
            )}

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center">
                <p className="font-bold text-foreground">
                  No encontramos productos con esos filtros.
                </p>
                <Link
                  href={`/dashboard/establishments/${establishmentId}/catalog`}
                  className="mt-2 inline-flex text-sm font-semibold text-primary"
                >
                  Ver todo el catálogo
                </Link>
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <div className="mt-5 flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white px-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Store className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-bold text-foreground">
            Todavía no cargaste nada
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Agregá algunos productos o servicios destacados para
            que los visitantes conozcan mejor tu comercio.
          </p>
        </div>
      )}

      <datalist id="business-catalog-categories">
        {categories.map((categoryName) => (
          <option
            key={categoryName}
            value={categoryName}
          />
        ))}
      </datalist>
    </section>
  );
}
