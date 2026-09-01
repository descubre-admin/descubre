import Image from "next/image";
import { Database, Store } from "lucide-react";

import { createBusinessCatalogItemFromMasterAction } from "@/actions/businessCatalogActions";
import MasterProductSearch from "@/components/catalog/MasterProductSearch";
import type { BusinessCatalogItem } from "@/types/businessCatalog";
import type { MasterProduct } from "@/types/masterProduct";

export function CatalogSharedSearch({
  establishmentId,
  query,
  items,
  results,
}: {
  establishmentId: string;
  query: string;
  items: BusinessCatalogItem[];
  results: MasterProduct[];
}) {
  return (
    <section className="mt-8 rounded-[1.75rem] border border-primary/15 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Database className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
              Catálogo compartido
            </p>
            <h2 className="mt-1 text-xl font-bold text-foreground">
              Buscá antes de cargar
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Si el producto ya existe en Descubre, agregalo en segundos y
              completá solamente el precio de tu negocio.
            </p>
          </div>
        </div>

        <MasterProductSearch
          key={query}
          initialQuery={query}
        />
      </div>

      {query.trim().length >= 2 ? (
        <div className="mt-6">
          {results.length > 0 ? (
            <div className="grid gap-3">
              {results.map((product) => {
                const alreadyAdded = items.some(
                  (item) => item.masterProductId === product.id,
                );

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-background/35 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-white">
                        {product.imageUrl ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-primary">
                            <Store
                              className="size-6"
                              aria-hidden
                            />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-foreground">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {[
                            product.brand,
                            product.presentation,
                            product.category,
                          ]
                            .filter(Boolean)
                            .join(" · ") ||
                            "Producto compartido de Descubre"}
                        </p>
                      </div>
                    </div>

                    {alreadyAdded ? (
                      <span className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-50 px-4 text-sm font-bold text-emerald-700">
                        Ya está en tu catálogo
                      </span>
                    ) : (
                      <form
                        action={
                          createBusinessCatalogItemFromMasterAction
                        }
                        className="flex flex-col gap-2 sm:flex-row sm:items-center"
                      >
                        <input
                          type="hidden"
                          name="establishmentId"
                          value={establishmentId}
                        />
                        <input
                          type="hidden"
                          name="masterProductId"
                          value={product.id}
                        />
                        <input
                          type="hidden"
                          name="displayOrder"
                          value={items.length}
                        />
                        <input
                          type="hidden"
                          name="categoryOverride"
                          value={product.category ?? ""}
                        />

                        <div className="relative sm:w-40">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                            $
                          </span>
                          <input
                            name="price"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            placeholder="Tu precio"
                            className="h-11 w-full rounded-xl border border-border bg-white pl-7 pr-3 text-sm outline-none focus:border-primary"
                          />
                        </div>

                        <button
                          type="submit"
                          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary/90"
                        >
                          Agregar
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-background/40 p-5 text-sm text-muted-foreground">
              No encontramos “{query}”. Podés crearlo abajo y
              guardarlo en el catálogo compartido para que quede
              disponible la próxima vez.
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
