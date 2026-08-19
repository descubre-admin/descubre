import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Pencil, Plus, Store, Trash2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import {
  createBusinessCatalogItemAction,
  deleteBusinessCatalogItemAction,
  updateBusinessCatalogItemAction,
} from "@/actions/businessCatalogActions";
import { saveBusinessWhatsappSettingsAction } from "@/actions/businessWhatsappSettingsActions";
import { createClient } from "@/lib/supabase/server";
import { getManagedBusinessCatalog } from "@/services/businessCatalogService";
import { getBusinessWhatsappSettings } from "@/services/businessWhatsappSettingsService";
import { formatCurrency } from "@/utils/formatCurrency";

type CatalogPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string; message?: string; error?: string }>;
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
  const { edit, message, error: pageError } = await searchParams;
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

  const [items, whatsappSettings] = await Promise.all([
    getManagedBusinessCatalog(id),
    getBusinessWhatsappSettings(id),
  ]);
  const editingItem = edit ? items.find((item) => item.id === edit) ?? null : null;
  const action = editingItem ? updateBusinessCatalogItemAction : createBusinessCatalogItemAction;

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href={`/dashboard/establishments/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver al comercio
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

        <section className="mt-8 rounded-[1.75rem] border border-border/70 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <MessageCircle className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">WhatsApp</p>
              <h2 className="mt-1 text-xl font-bold text-foreground">Mensajes para tus productos</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Configurá las tres opciones que verá el visitante antes de abrir WhatsApp. Usá <strong>{"{producto}"}</strong> y <strong>{"{negocio}"}</strong> para que Descubre complete esos datos automáticamente.
              </p>
            </div>
          </div>

          <form action={saveBusinessWhatsappSettingsAction} className="mt-6">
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
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
          <form
            action={action}
            className="rounded-[1.75rem] border border-border/70 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24"
          >
            <input type="hidden" name="establishmentId" value={id} />
            {editingItem ? <input type="hidden" name="itemId" value={editingItem.id} /> : null}

            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                {editingItem ? <Pencil className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                  {editingItem ? "Editar" : "Nuevo"}
                </p>
                <h2 className="text-lg font-bold text-foreground">
                  {editingItem ? editingItem.name : "Producto o servicio"}
                </h2>
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="name" className="text-sm font-semibold text-foreground">Nombre *</label>
              <input id="name" name="name" required minLength={2} maxLength={120} defaultValue={editingItem?.name ?? ""} className={inputClass} placeholder="Ej.: Hamburguesa completa" />
            </div>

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
              <label htmlFor="image" className="text-sm font-semibold text-foreground">
                Foto <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full rounded-xl border border-border bg-white p-2 text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:font-semibold file:text-primary" />
              <p className="mt-2 text-xs leading-5 text-muted-foreground">JPG, PNG o WebP. Máximo 5 MB.</p>
              {editingItem?.imageUrl ? (
                <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-xl bg-muted">
                  <Image src={editingItem.imageUrl} alt={editingItem.name} fill unoptimized className="object-cover" />
                </div>
              ) : null}
            </div>

            <div className="mt-5">
              <label htmlFor="displayOrder" className="text-sm font-semibold text-foreground">Orden</label>
              <input id="displayOrder" name="displayOrder" type="number" min="0" step="1" defaultValue={editingItem?.displayOrder ?? items.length} className={inputClass} />
              <p className="mt-2 text-xs text-muted-foreground">Los números más bajos aparecen primero.</p>
            </div>

            <label className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
              <input type="checkbox" name="isActive" defaultChecked={editingItem?.isActive ?? true} className="size-4 accent-[var(--primary)]" />
              <span>
                <span className="block text-sm font-semibold text-foreground">Visible públicamente</span>
                <span className="block text-xs text-muted-foreground">Podés ocultarlo sin eliminarlo.</span>
              </span>
            </label>

            <button type="submit" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90">
              {editingItem ? "Guardar cambios" : "Agregar al catálogo"}
            </button>
          </form>

          <section>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-foreground">Productos y servicios cargados</h2>
                <p className="mt-1 text-sm text-muted-foreground">{items.length === 1 ? "1 elemento" : `${items.length} elementos`}</p>
              </div>
            </div>

            {items.length > 0 ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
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
                        <h3 className="font-bold text-foreground">{item.name}</h3>
                        {item.price !== null ? <span className="text-sm font-black text-primary">{formatCurrency(item.price, "ARS")}</span> : null}
                      </div>
                      {item.description ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p> : null}
                      <div className="mt-4 flex gap-2">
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
                ))}
              </div>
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
