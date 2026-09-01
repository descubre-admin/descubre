import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUp, Database, MessageCircle, Pencil, Plus, Store, Trash2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import {
  createBusinessCatalogItemAction,
  createBusinessCatalogItemFromMasterAction,
  deleteBusinessCatalogItemAction,
  moveBusinessCatalogItemAction,
  updateBusinessCatalogCategoryAction,
  updateBusinessCatalogItemAction,
} from "@/actions/businessCatalogActions";
import { saveBusinessWhatsappSettingsAction } from "@/actions/businessWhatsappSettingsActions";
import { createClient } from "@/lib/supabase/server";
import { getManagedBusinessCatalog } from "@/services/businessCatalogService";
import { getBusinessWhatsappSettings } from "@/services/businessWhatsappSettingsService";
import { formatCurrency } from "@/utils/formatCurrency";
import { searchMasterProducts } from "@/repositories/masterProductRepository";
import { findManagedCatalogOffers } from "@/repositories/businessCatalogOfferRepository";
import { deactivateCatalogOfferAction, saveCatalogOfferAction } from "@/actions/businessCatalogOfferActions";
import { CatalogImageInput } from "@/components/catalog/CatalogImageInput";
import MasterProductSearch from "@/components/catalog/MasterProductSearch";

type CatalogPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string; message?: string; error?: string; q?: string; productSearch?: string; category?: string }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
  categories: { slug: string } | { slug: string }[] | null;
};

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default async function CatalogPage({ params, searchParams }: CatalogPageProps) {
  const { id } = await params;
  const { edit, message, error: pageError, q = "", productSearch = "", category = "" } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", id)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle();
  if (!membership) notFound();

  const { data: establishment, error } = await supabase
    .from("establishments")
    .select("id, name, categories!inner(slug)")
    .eq("id", id)
    .single()
    .overrideTypes<EstablishmentRow, { merge: false }>();

  if (error || !establishment || first(establishment.categories)?.slug !== "businesses") {
    notFound();
  }

  const [items, whatsappSettings, masterResults, catalogOffers] = await Promise.all([
    getManagedBusinessCatalog(id),
    getBusinessWhatsappSettings(id),
    q.trim().length >= 2 ? searchMasterProducts(q) : Promise.resolve([]),
    findManagedCatalogOffers(id),
  ]);
  const offersByItem = new Map(catalogOffers.map((offer) => [offer.catalogItemId, offer]));
  const editingItem = edit ? items.find((item) => item.id === edit) ?? null : null;
  const action = editingItem ? updateBusinessCatalogItemAction : createBusinessCatalogItemAction;
  const categories = Array.from(
    new Set(items.map((item) => item.category?.trim()).filter((value): value is string => Boolean(value))),
  ).sort((a, b) => a.localeCompare(b, "es"));
  const normalizedProductSearch = productSearch.trim().toLocaleLowerCase("es");
  const filteredItems = items.filter((item) => {
    const matchesCategory = !category || item.category === category;
    const haystack = [item.name, item.masterBrand, item.masterPresentation, item.description]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("es");
    const matchesSearch = !normalizedProductSearch || haystack.includes(normalizedProductSearch);
    return matchesCategory && matchesSearch;
  });
  const groupedItems = Array.from(
    filteredItems.reduce((groups, item) => {
      const key = item.category?.trim() || "Sin categoría";
      const current = groups.get(key) ?? [];
      current.push(item);
      groups.set(key, current);
      return groups;
    }, new Map<string, typeof items>()),
  );

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/dashboard/catalog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver a Catálogo
        </Link>

        <header className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Catálogo del comercio
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Lo que encontrás acá
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              Mostrá productos o servicios destacados de {establishment.name}. El precio y la foto son opcionales.
            </p>
          </div>
          {editingItem ? (
            <Link
              href={`/dashboard/establishments/${id}/catalog`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-foreground"
            >
              <Plus className="size-4" aria-hidden />
              Agregar otro
            </Link>
          ) : null}
        </header>

        {message ? (
          <div className="mt-6 rounded-xl border border-primary/25 bg-secondary p-4 text-sm font-semibold text-primary">
            {message}
          </div>
        ) : null}
        {pageError ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {pageError}
          </div>
        ) : null}

        <section className="mt-8 rounded-[1.75rem] border border-primary/15 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                <Database className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">Catálogo compartido</p>
                <h2 className="mt-1 text-xl font-bold text-foreground">Buscá antes de cargar</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Si el producto ya existe en Descubre, agregalo en segundos y completá solamente el precio de tu negocio.
                </p>
              </div>
            </div>
            <MasterProductSearch key={q} initialQuery={q} />
          </div>

          {q.trim().length >= 2 ? (
            <div className="mt-6">
              {masterResults.length > 0 ? (
                <div className="grid gap-3">
                  {masterResults.map((product) => {
                    const alreadyAdded = items.some((item) => item.masterProductId === product.id);
                    return (
                      <div key={product.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-background/35 p-4 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-white">
                            {product.imageUrl ? (
                              <Image src={product.imageUrl} alt={product.name} fill unoptimized className="object-contain p-1" />
                            ) : (
                              <span className="flex size-full items-center justify-center text-primary"><Store className="size-6" aria-hidden /></span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-foreground">{product.name}</h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {[product.brand, product.presentation, product.category].filter(Boolean).join(" · ") || "Producto compartido de Descubre"}
                            </p>
                          </div>
                        </div>
                        {alreadyAdded ? (
                          <span className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-50 px-4 text-sm font-bold text-emerald-700">Ya está en tu catálogo</span>
                        ) : (
                          <form action={createBusinessCatalogItemFromMasterAction} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <input type="hidden" name="establishmentId" value={id} />
                            <input type="hidden" name="masterProductId" value={product.id} />
                            <input type="hidden" name="displayOrder" value={items.length} />
                            <input type="hidden" name="categoryOverride" value={product.category ?? ""} />
                            <div className="relative sm:w-40">
                              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">$</span>
                              <input name="price" type="number" min="0" step="0.01" required placeholder="Tu precio" className="h-11 w-full rounded-xl border border-border bg-white pl-7 pr-3 text-sm outline-none focus:border-primary" />
                            </div>
                            <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary/90">Agregar</button>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-background/40 p-5 text-sm text-muted-foreground">
                  No encontramos “{q}”. Podés crearlo abajo y guardarlo en el catálogo compartido para que quede disponible la próxima vez.
                </div>
              )}
            </div>
          ) : null}
        </section>

        <details className="mt-6 rounded-2xl border border-border/70 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <MessageCircle className="size-4.5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">Configuración de WhatsApp</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Mensajes que se muestran al consultar un producto.</p>
              </div>
            </div>
            <span className="text-xs font-bold text-primary">Configurar</span>
          </summary>

          <form action={saveBusinessWhatsappSettingsAction} className="border-t border-border/60 p-4 sm:p-5">
            <input type="hidden" name="establishmentId" value={id} />
            <div className="grid gap-5 lg:grid-cols-3">
              {[
                { n: 1, label: whatsappSettings.option1Label, message: whatsappSettings.option1Message },
                { n: 2, label: whatsappSettings.option2Label, message: whatsappSettings.option2Message },
                { n: 3, label: whatsappSettings.option3Label, message: whatsappSettings.option3Message },
              ].map((option) => (
                <div key={option.n} className="rounded-2xl border border-border bg-background/45 p-4">
                  <p className="text-sm font-black text-primary">Opción {option.n}</p>
                  <label htmlFor={`option${option.n}Label`} className="mt-4 block text-sm font-semibold text-foreground">Texto del botón</label>
                  <input
                    id={`option${option.n}Label`}
                    name={`option${option.n}Label`}
                    required
                    maxLength={50}
                    defaultValue={option.label}
                    className={inputClass}
                  />
                  <label htmlFor={`option${option.n}Message`} className="mt-4 block text-sm font-semibold text-foreground">Mensaje de WhatsApp</label>
                  <textarea
                    id={`option${option.n}Message`}
                    name={`option${option.n}Message`}
                    required
                    maxLength={500}
                    rows={5}
                    defaultValue={option.message}
                    className={`${inputClass} resize-y`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-foreground">Ejemplo: “Hola, vi {"{producto}"} de {"{negocio}"} en Descubre Reta y quisiera pedirlo.”</p>
              <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90">
                Guardar mensajes
              </button>
            </div>
          </form>
        </details>

        <div className="mt-6 space-y-6">
          <details open={Boolean(editingItem)} className="rounded-2xl border border-border/70 bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 sm:p-5">
              <div>
                <p className="text-sm font-black text-foreground">{editingItem ? `Editar ${editingItem.name}` : "Agregar un producto"}</p>
                <p className="mt-1 text-xs text-muted-foreground">{editingItem ? "Actualizá precio, sección, foto o visibilidad." : "Buscá primero en Descubre o creá uno nuevo."}</p>
              </div>
              <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white">
                {editingItem ? "Editando" : "+ Agregar"}
              </span>
            </summary>
            <form
              action={action}
              className="border-t border-border/60 p-5 sm:p-6"
            >
            <input type="hidden" name="establishmentId" value={id} />
            {editingItem ? <input type="hidden" name="itemId" value={editingItem.id} /> : null}

            <div className="mt-6">
              <label htmlFor="name" className="text-sm font-semibold text-foreground">Nombre *</label>
              <input id="name" name="name" required minLength={2} maxLength={120} defaultValue={editingItem?.name ?? ""} className={inputClass} placeholder="Ej.: Hamburguesa completa" />
            </div>

            {!editingItem ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="brand" className="text-sm font-semibold text-foreground">Marca <span className="font-normal text-muted-foreground">(opcional)</span></label>
                  <input id="brand" name="brand" maxLength={80} className={inputClass} placeholder="Ej.: Coca-Cola" />
                </div>
                <div>
                  <label htmlFor="presentation" className="text-sm font-semibold text-foreground">Presentación <span className="font-normal text-muted-foreground">(opcional)</span></label>
                  <input id="presentation" name="presentation" maxLength={80} className={inputClass} placeholder="Ej.: 2,25 L" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="category" className="text-sm font-semibold text-foreground">Categoría <span className="font-normal text-muted-foreground">(opcional)</span></label>
                  <input id="category" name="category" list="master-product-categories" maxLength={80} className={inputClass} placeholder="Ej.: Bebidas" />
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
                  <p className="mt-2 text-xs text-muted-foreground">Estos datos ayudan a que el próximo comercio encuentre el producto más rápido.</p>
                </div>
              </div>
            ) : null}

            <div className="mt-5">
              <label htmlFor="description" className="text-sm font-semibold text-foreground">Descripción <span className="font-normal text-muted-foreground">(opcional)</span></label>
              <textarea id="description" name="description" rows={3} maxLength={500} defaultValue={editingItem?.description ?? ""} className={`${inputClass} resize-y`} placeholder="Contá brevemente qué incluye." />
            </div>

            <div className="mt-5">
              <label htmlFor="price" className="text-sm font-semibold text-foreground">Precio en pesos</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 font-bold text-muted-foreground">$</span>
                <input id="price" name="price" type="number" min="0" step="0.01" defaultValue={editingItem?.price ?? ""} className={`${inputClass} pl-8`} placeholder="15000" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Todos los precios de Descubre se muestran en pesos argentinos.</p>
            </div>

            <div className="mt-5">
              <label htmlFor="categoryOverride" className="text-sm font-semibold text-foreground">
                Sección en tu catálogo <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <input
                id="categoryOverride"
                name="categoryOverride"
                list="business-catalog-categories"
                maxLength={80}
                defaultValue={editingItem?.categoryOverride ?? editingItem?.category ?? ""}
                className={inputClass}
                placeholder="Ej.: Ofertas del finde"
              />
              <datalist id="business-catalog-categories">
                {categories.map((categoryName) => <option key={categoryName} value={categoryName} />)}
              </datalist>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Esta sección es solo para tu negocio. No modifica la categoría general del producto compartido.
              </p>
            </div>

            <div className="mt-5">
              <label htmlFor="image" className="text-sm font-semibold text-foreground">
                Foto <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <CatalogImageInput />
              {editingItem?.imageUrl ? (
                <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-xl bg-muted">
                  <Image src={editingItem.imageUrl} alt={editingItem.name} fill unoptimized className="object-cover" />
                </div>
              ) : null}
            </div>

            <input type="hidden" name="displayOrder" value={editingItem?.displayOrder ?? items.length} />

            <label className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
              <input type="checkbox" name="isActive" defaultChecked={editingItem?.isActive ?? true} className="size-4 accent-[var(--primary)]" />
              <span>
                <span className="block text-sm font-semibold text-foreground">Visible públicamente</span>
                <span className="block text-xs text-muted-foreground">Podés ocultarlo sin eliminarlo.</span>
              </span>
            </label>

            {!editingItem ? (
              <label className="mt-5 flex items-start gap-3 rounded-xl border border-primary/15 bg-secondary/35 px-4 py-3">
                <input type="checkbox" name="shareToMaster" defaultChecked className="mt-0.5 size-4 accent-[var(--primary)]" />
                <span>
                  <span className="block text-sm font-semibold text-foreground">Sumarlo al catálogo compartido de Descubre</span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">La próxima vez, otro comercio podrá encontrar este producto y cargarlo mucho más rápido. El precio seguirá siendo exclusivo de tu negocio.</span>
                </span>
              </label>
            ) : null}

            <button type="submit" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90">
              {editingItem ? "Guardar cambios" : "Agregar al catálogo"}
            </button>
            </form>
          </details>

          <section>
            <div>
              <h2 className="text-xl font-bold text-foreground">Productos y servicios cargados</h2>
              <p className="mt-1 text-sm text-muted-foreground">{items.length === 1 ? "1 elemento" : `${items.length} elementos`}</p>
            </div>

            {items.length > 0 ? (
              <>
                <form method="get" className="mt-5 rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
                    <div>
                      <label htmlFor="productSearch" className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">Buscar en mi catálogo</label>
                      <input id="productSearch" name="productSearch" defaultValue={productSearch} className={inputClass} placeholder="Ej.: coca, yerba, detergente…" />
                    </div>
                    <div>
                      <label htmlFor="categoryFilter" className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">Categoría</label>
                      <select id="categoryFilter" name="category" defaultValue={category} className={inputClass}>
                        <option value="">Todas</option>
                        {categories.map((categoryName) => <option key={categoryName} value={categoryName}>{categoryName}</option>)}
                      </select>
                    </div>
                    <button type="submit" className="min-h-12 self-end rounded-xl bg-primary px-5 text-sm font-bold text-white">Filtrar</button>
                  </div>
                  {(productSearch || category) ? (
                    <Link href={`/dashboard/establishments/${id}/catalog`} className="mt-3 inline-flex text-sm font-semibold text-primary">Limpiar filtros</Link>
                  ) : null}
                </form>

                <div className="mt-6 space-y-8">
                  {groupedItems.map(([categoryName, categoryItems]) => (
                    <section key={categoryName}>
                      <div className="mb-3 flex items-center gap-3">
                        <h3 className="text-base font-black text-foreground">{categoryName}</h3>
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary">{categoryItems.length}</span>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {categoryItems.map((item) => {
                          const index = items.findIndex((candidate) => candidate.id === item.id);
                          return (
                  <article key={item.id} className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
                    {item.imageUrl ? (
                      <div className="relative aspect-[16/10] bg-muted">
                        <Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover" />
                        {!item.isActive ? (
                          <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-bold text-white">Oculto</span>
                        ) : null}
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] items-center justify-center bg-secondary/35 text-primary">
                        <Store className="size-9" aria-hidden />
                      </div>
                    )}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-foreground">{item.name}</h3>
                          {item.masterProductId ? <span className="mt-1 inline-flex rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-primary">Producto compartido</span> : null}
                        </div>
                        {item.price !== null ? <span className="text-sm font-black text-primary">{formatCurrency(item.price, "ARS")}</span> : null}
                      </div>
                      {item.description ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p> : null}
                      {(() => {
                        const offer = offersByItem.get(item.id);
                        const isCurrent = offer?.isActive && new Date(offer.endsAt).getTime() >= Date.now();
                        return (
                          <details className="mt-3 rounded-xl border border-orange-200 bg-orange-50/50">
                            <summary className="cursor-pointer list-none px-3 py-2 text-xs font-black text-orange-700">
                              {isCurrent ? `🔥 Oferta activa · ${formatCurrency(offer.offerPrice, "ARS")}` : "🔥 Crear oferta"}
                            </summary>
                            <form action={saveCatalogOfferAction} className="grid gap-2 border-t border-orange-200 p-3 sm:grid-cols-2">
                              <input type="hidden" name="establishmentId" value={id}/>
                              <input type="hidden" name="catalogItemId" value={item.id}/>
                              <div><label className="text-[11px] font-bold text-muted-foreground">Precio oferta</label><input name="offerPrice" type="number" min="0" step="0.01" required defaultValue={offer?.offerPrice ?? ""} className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"/></div>
                              <div><label className="text-[11px] font-bold text-muted-foreground">Hasta</label><input name="endsAt" type="date" required defaultValue={offer?.endsAt?.slice(0,10) ?? ""} className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"/></div>
                              <button className="rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white sm:col-span-2">Guardar oferta</button>
                            </form>
                            {isCurrent ? <form action={deactivateCatalogOfferAction} className="px-3 pb-3"><input type="hidden" name="establishmentId" value={id}/><input type="hidden" name="catalogItemId" value={item.id}/><button className="text-xs font-bold text-red-600">Desactivar oferta</button></form> : null}
                          </details>
                        );
                      })()}
                      <form action={updateBusinessCatalogCategoryAction} className="mt-3 flex items-center gap-2">
                        <input type="hidden" name="establishmentId" value={id} />
                        <input type="hidden" name="itemId" value={item.id} />
                        <input
                          name="categoryOverride"
                          list="business-catalog-categories"
                          maxLength={80}
                          defaultValue={item.categoryOverride ?? item.category ?? ""}
                          placeholder="Sección"
                          aria-label={`Sección de ${item.name}`}
                          className="min-w-0 flex-1 rounded-lg border border-border bg-background/50 px-3 py-2 text-xs font-semibold text-foreground outline-none focus:border-primary"
                        />
                        <button type="submit" className="rounded-lg border border-primary/20 bg-secondary/50 px-3 py-2 text-xs font-bold text-primary transition hover:bg-secondary">
                          Guardar
                        </button>
                      </form>
                      <div className="mt-4 flex gap-2">
                        <div className="flex overflow-hidden rounded-lg border border-border">
                          <form action={moveBusinessCatalogItemAction}>
                            <input type="hidden" name="establishmentId" value={id} />
                            <input type="hidden" name="itemId" value={item.id} />
                            <input type="hidden" name="direction" value="up" />
                            <button type="submit" disabled={index === 0} aria-label={`Subir ${item.name}`} className="inline-flex size-10 items-center justify-center text-foreground transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-30">
                              <ArrowUp className="size-4" aria-hidden />
                            </button>
                          </form>
                          <form action={moveBusinessCatalogItemAction} className="border-l border-border">
                            <input type="hidden" name="establishmentId" value={id} />
                            <input type="hidden" name="itemId" value={item.id} />
                            <input type="hidden" name="direction" value="down" />
                            <button type="submit" disabled={index === items.length - 1} aria-label={`Bajar ${item.name}`} className="inline-flex size-10 items-center justify-center text-foreground transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-30">
                              <ArrowDown className="size-4" aria-hidden />
                            </button>
                          </form>
                        </div>
                        <Link href={`/dashboard/establishments/${id}/catalog?edit=${item.id}`} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground transition hover:bg-background">
                          <Pencil className="size-4" aria-hidden />
                          Editar
                        </Link>
                        <form action={deleteBusinessCatalogItemAction}>
                          <input type="hidden" name="establishmentId" value={id} />
                          <input type="hidden" name="itemId" value={item.id} />
                          <button type="submit" aria-label={`Eliminar ${item.name}`} className="inline-flex size-10 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50">
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </form>
                      </div>
                    </div>
                  </article>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                  {filteredItems.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center">
                      <p className="font-bold text-foreground">No encontramos productos con esos filtros.</p>
                      <Link href={`/dashboard/establishments/${id}/catalog`} className="mt-2 inline-flex text-sm font-semibold text-primary">Ver todo el catálogo</Link>
                    </div>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="mt-5 flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white px-6 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"><Store className="size-7" aria-hidden /></span>
                <h3 className="mt-4 text-lg font-bold text-foreground">Todavía no cargaste nada</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Agregá algunos productos o servicios destacados para que los visitantes conozcan mejor tu comercio.</p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
