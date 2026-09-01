import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Plus, Tags } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createBusinessFlyerAction } from "@/actions/businessFlyerActions";
import { findBusinessFlyers } from "@/repositories/businessFlyerRepository";
import { findManagedBusinessCatalogItems } from "@/repositories/businessCatalogRepository";
import { formatCurrency } from "@/utils/formatCurrency";

export default async function BusinessOffersPage({
  params,
  searchParams,
}: {
  params: Promise<{ establishmentId: string }>;
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const { establishmentId } = await params;
  const { message, error } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase.from("establishment_members").select("role")
    .eq("establishment_id", establishmentId).eq("user_id", user.id).in("role", ["owner","manager"]).maybeSingle();
  if (!membership) notFound();

  const { data: business } = await supabase.from("establishments").select("name").eq("id", establishmentId).single();
  if (!business) notFound();

  const [flyers, catalog] = await Promise.all([
    findBusinessFlyers(establishmentId),
    findManagedBusinessCatalogItems(establishmentId),
  ]);

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link href="/dashboard/offers" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Volver</Link>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Ofertas</p><h1 className="mt-2 text-3xl font-black text-foreground">{business.name}</h1><p className="mt-2 text-muted-foreground">Creá folletos usando los productos que ya cargaste en tu catálogo.</p></div>
        </div>
        {message ? <div className="mt-5 rounded-xl bg-secondary p-4 text-sm font-bold text-primary">{message}</div> : null}
        {error ? <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{error}</div> : null}

        <details className="mt-7 rounded-2xl border border-border/70 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between p-5">
            <div><p className="font-black text-foreground">Crear folleto</p><p className="mt-1 text-sm text-muted-foreground">Seleccioná productos y definí sus precios de oferta.</p></div>
            <span className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white"><Plus className="size-4" />Nuevo</span>
          </summary>
          <form action={createBusinessFlyerAction} className="border-t border-border/60 p-5">
            <input type="hidden" name="establishmentId" value={establishmentId} />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1"><label className="text-sm font-semibold">Título</label><input name="title" required maxLength={120} placeholder="Ofertas de la semana" className="mt-2 w-full rounded-xl border border-border px-3.5 py-3" /></div>
              <div><label className="text-sm font-semibold">Desde</label><input name="startsAt" type="date" className="mt-2 w-full rounded-xl border border-border px-3.5 py-3" /></div>
              <div><label className="text-sm font-semibold">Hasta</label><input name="endsAt" type="date" className="mt-2 w-full rounded-xl border border-border px-3.5 py-3" /></div>
            </div>
            <h2 className="mt-7 font-black">Elegí productos</h2>
            {catalog.length ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {catalog.map((item) => (
                  <label key={item.id} className="flex gap-3 rounded-xl border border-border p-3">
                    <input type="checkbox" name="catalogItemId" value={item.id} className="mt-2 size-4 accent-[var(--primary)]" />
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">{item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover" /> : null}</div>
                    <div className="min-w-0 flex-1"><p className="truncate font-bold">{item.name}</p><p className="text-xs text-muted-foreground">{item.price !== null ? `Actual: ${formatCurrency(item.price,"ARS")}` : "Sin precio actual"}</p><input name={`offerPrice_${item.id}`} type="number" min="0" step="0.01" placeholder="Precio oferta" className="mt-2 w-full rounded-lg border border-border px-3 py-2 text-sm" /></div>
                  </label>
                ))}
              </div>
            ) : <p className="mt-3 rounded-xl bg-muted/40 p-4 text-sm text-muted-foreground">Primero cargá productos en tu Catálogo.</p>}
            <button disabled={!catalog.length} className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Guardar borrador</button>
          </form>
        </details>

        <section className="mt-8">
          <div className="flex items-center gap-3"><Tags className="size-5 text-primary" /><h2 className="text-xl font-black">Mis folletos</h2></div>
          {flyers.length ? <div className="mt-4 grid gap-4 sm:grid-cols-2">{flyers.map((flyer) => <Link href={`/dashboard/offers/${establishmentId}/${flyer.id}`} key={flyer.id} className="block rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition hover:border-primary/25 hover:shadow-md"><div className="flex items-start justify-between gap-3"><div><h3 className="font-black">{flyer.title}</h3><p className="mt-1 text-sm text-muted-foreground">{flyer.itemCount} productos{flyer.endsAt ? ` · hasta ${flyer.endsAt}` : ""}</p><p className="mt-3 text-sm font-bold text-primary">Ver vista previa →</p></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">{flyer.status === "draft" ? "Borrador" : flyer.status === "published" ? "Publicado" : "Archivado"}</span></div></Link>)}</div> : <div className="mt-4 rounded-2xl border border-dashed border-border bg-white p-8 text-center text-muted-foreground">Todavía no creaste folletos.</div>}
        </section>
      </section>
    </main>
  );
}
