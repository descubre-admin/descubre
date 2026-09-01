import Image from "next/image";

import {
  createBusinessCatalogItemAction,
  updateBusinessCatalogItemAction,
} from "@/actions/businessCatalogActions";
import { CatalogImageInput } from "@/components/catalog/CatalogImageInput";
import type { BusinessCatalogItem } from "@/types/businessCatalog";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

export function CatalogItemForm({
  establishmentId,
  editingItem,
  itemCount,
  categories,
}: {
  establishmentId: string;
  editingItem: BusinessCatalogItem | null;
  itemCount: number;
  categories: string[];
}) {
  const action = editingItem
    ? updateBusinessCatalogItemAction
    : createBusinessCatalogItemAction;

  return (
    <details
      open={Boolean(editingItem)}
      className="rounded-2xl border border-border/70 bg-white shadow-sm"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 sm:p-5">
        <div>
          <p className="text-sm font-black text-foreground">
            {editingItem
              ? `Editar ${editingItem.name}`
              : "Agregar un producto"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {editingItem
              ? "Actualizá precio, sección, foto o visibilidad."
              : "Buscá primero en Descubre o creá uno nuevo."}
          </p>
        </div>

        <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white">
          {editingItem ? "Editando" : "+ Agregar"}
        </span>
      </summary>

      <form
        action={action}
        className="border-t border-border/60 p-5 sm:p-6"
      >
        <input
          type="hidden"
          name="establishmentId"
          value={establishmentId}
        />
        {editingItem ? (
          <input
            type="hidden"
            name="itemId"
            value={editingItem.id}
          />
        ) : null}

        <div>
          <label
            htmlFor="name"
            className="text-sm font-semibold text-foreground"
          >
            Nombre *
          </label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            defaultValue={editingItem?.name ?? ""}
            className={inputClass}
            placeholder="Ej.: Hamburguesa completa"
          />
        </div>

        {!editingItem ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="brand"
                className="text-sm font-semibold text-foreground"
              >
                Marca{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>
              <input
                id="brand"
                name="brand"
                maxLength={80}
                className={inputClass}
                placeholder="Ej.: Coca-Cola"
              />
            </div>

            <div>
              <label
                htmlFor="presentation"
                className="text-sm font-semibold text-foreground"
              >
                Presentación{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>
              <input
                id="presentation"
                name="presentation"
                maxLength={80}
                className={inputClass}
                placeholder="Ej.: 2,25 L"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="category"
                className="text-sm font-semibold text-foreground"
              >
                Categoría{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>
              <input
                id="category"
                name="category"
                list="master-product-categories"
                maxLength={80}
                className={inputClass}
                placeholder="Ej.: Bebidas"
              />
              <datalist id="master-product-categories">
                <option value="Almacén" />
                <option value="Bebidas" />
                <option value="Lácteos" />
                <option value="Limpieza" />
                <option value="Perfumería" />
                <option value="Congelados" />
                <option value="Panadería" />
                <option value="Ferretería" />
                <option value="Indumentaria" />
                <option value="Regalería" />
              </datalist>
              <p className="mt-2 text-xs text-muted-foreground">
                Estos datos ayudan a que el próximo comercio
                encuentre el producto más rápido.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-5">
          <label
            htmlFor="description"
            className="text-sm font-semibold text-foreground"
          >
            Descripción{" "}
            <span className="font-normal text-muted-foreground">
              (opcional)
            </span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            maxLength={500}
            defaultValue={editingItem?.description ?? ""}
            className={`${inputClass} resize-y`}
            placeholder="Contá brevemente qué incluye."
          />
        </div>

        <div className="mt-5">
          <label
            htmlFor="price"
            className="text-sm font-semibold text-foreground"
          >
            Precio en pesos
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 font-bold text-muted-foreground">
              $
            </span>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={editingItem?.price ?? ""}
              className={`${inputClass} pl-8`}
              placeholder="15000"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Todos los precios de Descubre se muestran en pesos argentinos.
          </p>
        </div>

        <div className="mt-5">
          <label
            htmlFor="categoryOverride"
            className="text-sm font-semibold text-foreground"
          >
            Sección en tu catálogo{" "}
            <span className="font-normal text-muted-foreground">
              (opcional)
            </span>
          </label>
          <input
            id="categoryOverride"
            name="categoryOverride"
            list="business-catalog-categories"
            maxLength={80}
            defaultValue={
              editingItem?.categoryOverride ??
              editingItem?.category ??
              ""
            }
            className={inputClass}
            placeholder="Ej.: Ofertas del finde"
          />
          <datalist id="business-catalog-categories">
            {categories.map((categoryName) => (
              <option
                key={categoryName}
                value={categoryName}
              />
            ))}
          </datalist>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Esta sección es solo para tu negocio. No modifica la
            categoría general del producto compartido.
          </p>
        </div>

        <div className="mt-5">
          <label
            htmlFor="image"
            className="text-sm font-semibold text-foreground"
          >
            Foto{" "}
            <span className="font-normal text-muted-foreground">
              (opcional)
            </span>
          </label>
          <CatalogImageInput />
          {editingItem?.imageUrl ? (
            <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-xl bg-muted">
              <Image
                src={editingItem.imageUrl}
                alt={editingItem.name}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : null}
        </div>

        <input
          type="hidden"
          name="displayOrder"
          value={editingItem?.displayOrder ?? itemCount}
        />

        <label className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={editingItem?.isActive ?? true}
            className="size-4 accent-[var(--primary)]"
          />
          <span>
            <span className="block text-sm font-semibold text-foreground">
              Visible públicamente
            </span>
            <span className="block text-xs text-muted-foreground">
              Podés ocultarlo sin eliminarlo.
            </span>
          </span>
        </label>

        {!editingItem ? (
          <label className="mt-5 flex items-start gap-3 rounded-xl border border-primary/15 bg-secondary/35 px-4 py-3">
            <input
              type="checkbox"
              name="shareToMaster"
              defaultChecked
              className="mt-0.5 size-4 accent-[var(--primary)]"
            />
            <span>
              <span className="block text-sm font-semibold text-foreground">
                Sumarlo al catálogo compartido de Descubre
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                La próxima vez, otro comercio podrá encontrar este
                producto y cargarlo mucho más rápido. El precio
                seguirá siendo exclusivo de tu negocio.
              </span>
            </span>
          </label>
        ) : null}

        <button
          type="submit"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90"
        >
          {editingItem ? "Guardar cambios" : "Agregar al catálogo"}
        </button>
      </form>
    </details>
  );
}
