import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, Archive, Copy, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { findBusinessFlyerDetail } from "@/repositories/businessFlyerRepository";
import { findManagedBusinessCatalogItems } from "@/repositories/businessCatalogRepository";
import { duplicateBusinessFlyerAction, setBusinessFlyerStatusAction, updateBusinessFlyerAction } from "@/actions/businessFlyerActions";
import { formatCurrency } from "@/utils/formatCurrency";

export default async function FlyerPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ establishmentId: string; flyerId: string }>;
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { establishmentId, flyerId } = await params;
  const { error, message } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase.from("establishment_members").select("role")
    .eq("establishment_id", establishmentId).eq("user_id", user.id).in("role", ["owner","manager"]).maybeSingle();
  if (!membership) notFound();

  const [{ data: business }, flyer, catalog] = await Promise.all([
    supabase.from("establishments").select("name").eq("id", establishmentId).single(),
    findBusinessFlyerDetail(flyerId, establishmentId),
    findManagedBusinessCatalogItems(establishmentId),
  ]);
  if (!business || !flyer) notFound();

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link href={`/dashboard/offers/${establishmentId}`} className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Mis folletos</Link>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Vista previa</p><h1 className="mt-2 text-3xl font-black">{flyer.title}</h1><p className="mt-2 text-sm text-muted-foreground">{business.name} · {flyer.items.length} productos</p></div>
          <div className="flex flex-wrap gap-2">
            <form action={duplicateBusinessFlyerAction}>
              <input type="hidden" name="establishmentId" value={establishmentId}/>
              <input type="hidden" name="flyerId" value={flyerId}/>
              <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-bold"><Copy className="size-4"/>Duplicar</button>
            </form>
            {flyer.status === "published" ? <Link href={`/offers/${flyerId}`} target="_blank" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white"><Eye className="size-4"/>Ver público</Link> : null}
            {flyer.status !== "published" ? <form action={setBusinessFlyerStatusAction}><input type="hidden" name="establishmentId" value={establishmentId}/><input type="hidden" name="flyerId" value={flyerId}/><input type="hidden" name="status" value="published"/><button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white"><CheckCircle2 className="size-4"/>Publicar</button></form> : null}
            {flyer.status === "published" ? <form action={setBusinessFlyerStatusAction}><input type="hidden" name="establishmentId" value={establishmentId}/><input type="hidden" name="flyerId" value={flyerId}/><input type="hidden" name="status" value="archived"/><button className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-bold"><Archive className="size-4"/>Archivar</button></form> : null}
          </div>
        </div>
        {error ? <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{error}</div> : null}
        {message ? <div className="mt-5 rounded-xl bg-secondary p-4 text-sm font-bold text-primary">{message}</div> : null}

        <details className="mt-6 rounded-2xl border border-border/70 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between p-5">
            <div><p className="font-black text-foreground">Editar folleto</p><p className="mt-1 text-sm text-muted-foreground">Cambiá fechas, productos y precios. Al guardar vuelve a borrador.</p></div>
            <span className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold"><Pencil className="size-4"/>Editar</span>
          </summary>
          <form action={updateBusinessFlyerAction} className="border-t border-border/60 p-5">
            <input type="hidden" name="establishmentId" value={establishmentId}/>
            <input type="hidden" name="flyerId" value={flyerId}/>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div><label className="text-sm font-semibold">Título</label><input name="title" required maxLength={120} defaultValue={flyer.title} className="mt-2 w-full rounded-xl border border-border px-3.5 py-3"/></div>
              <div><label className="text-sm font-semibold">Desde</label><input name="startsAt" type="date" defaultValue={flyer.startsAt ?? ""} className="mt-2 w-full rounded-xl border border-border px-3.5 py-3"/></div>
              <div><label className="text-sm font-semibold">Hasta</label><input name="endsAt" type="date" defaultValue={flyer.endsAt ?? ""} className="mt-2 w-full rounded-xl border border-border px-3.5 py-3"/></div>
              <div><label className="text-sm font-semibold">Diseño</label><select name="templateKey" defaultValue={flyer.templateKey} className="mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3"><option value="classic">Clásico</option><option value="offers">Ofertas</option><option value="minimal">Minimalista</option></select></div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {catalog.map((item) => {
                const current = flyer.items.find((flyerItem) => flyerItem.catalogItemId === item.id);
                return (
                  <label key={item.id} className="flex gap-3 rounded-xl border border-border p-3">
                    <input type="checkbox" name="catalogItemId" value={item.id} defaultChecked={Boolean(current)} className="mt-2 size-4 accent-[var(--primary)]"/>
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">{item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover"/> : null}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.price !== null ? `Actual: ${formatCurrency(item.price,"ARS")}` : "Sin precio actual"}</p>
                      <input name={`offerPrice_${item.id}`} type="number" min="0" step="0.01" defaultValue={current?.offerPrice ?? ""} placeholder="Precio oferta" className="mt-2 w-full rounded-lg border border-border px-3 py-2 text-sm"/>
                    </div>
                  </label>
                );
              })}
            </div>
            <button className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Guardar cambios</button>
          </form>
        </details>

        <div className="mt-7 rounded-[2rem] bg-[#0D2B45] p-5 shadow-xl sm:p-8">
          <div className="rounded-[1.5rem] bg-white p-5 sm:p-8">
            <div className="border-b border-border/60 pb-5 text-center">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">{business.name}</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#0D2B45] sm:text-4xl">{flyer.title}</h2>
              {(flyer.startsAt || flyer.endsAt) ? <p className="mt-2 text-sm text-muted-foreground">{flyer.startsAt ? `Desde ${flyer.startsAt}` : ""}{flyer.startsAt && flyer.endsAt ? " · " : ""}{flyer.endsAt ? `Hasta ${flyer.endsAt}` : ""}</p> : null}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {flyer.items.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-border/70 bg-white">
                  <div className="relative aspect-square bg-muted">{item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover"/> : null}</div>
                  <div className="p-3"><h3 className="line-clamp-2 min-h-10 text-sm font-bold">{item.name}</h3>{item.regularPrice !== null && item.offerPrice !== null && item.offerPrice !== item.regularPrice ? <p className="mt-2 text-xs text-muted-foreground line-through">{formatCurrency(item.regularPrice,"ARS")}</p> : null}<p className="mt-1 text-xl font-black text-primary">{formatCurrency(item.offerPrice ?? item.regularPrice ?? 0,"ARS")}</p></div>
                </article>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Eye className="size-4"/><span>Esta es la base visual del folleto digital. PDF y plantillas se agregarán después.</span></div>
      </section>
    </main>
  );
}
