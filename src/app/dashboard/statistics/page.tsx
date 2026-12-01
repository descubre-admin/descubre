import Link from "next/link";
import { redirect } from "next/navigation";
import { ChartNoAxesColumn, Eye, MessageCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type ListingStatistics = {
  establishment_id: string;
  name: string;
  views: number;
  whatsapp_clicks: number;
};

const formatCount = new Intl.NumberFormat("es-AR");

export default async function StatisticsPage({ searchParams }: {
  searchParams: Promise<{ ficha?: string }>;
}) {
  const { ficha } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase.rpc("get_my_listing_statistics");
  const rows: ListingStatistics[] = Array.isArray(data) ? data : [];
  const loadFailed = Boolean(error) || !Array.isArray(data);
  const selected = rows.find((row) => row.establishment_id === ficha);
  const visible = selected ? [selected] : rows;
  const total = visible.reduce((sum, row) => ({
    views: sum.views + row.views,
    clicks: sum.clicks + row.whatsapp_clicks,
  }), { views: 0, clicks: 0 });

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <header>
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <ChartNoAxesColumn className="size-5" aria-hidden />
          Últimos 30 días
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Estadísticas de tus fichas</h1>
      </header>

      {loadFailed ? (
        <p role="alert" className="rounded-2xl border border-border p-5 text-sm text-muted-foreground">
          No pudimos cargar las estadísticas. Volvé a intentar en unos minutos.
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-border p-5 text-sm text-muted-foreground">
          Cuando tengas una ficha, vas a poder ver su actividad acá.
        </p>
      ) : (
        <>
          {rows.length > 1 && (
            <form className="flex flex-wrap items-end gap-2">
              <label className="text-sm font-semibold text-foreground">Publicación
                <select name="ficha" defaultValue={selected?.establishment_id ?? ""} className="mt-1 block max-w-full rounded-xl border border-border bg-background px-3 py-2">
                  <option value="">Todas las fichas</option>
                  {rows.map((row) => <option key={row.establishment_id} value={row.establishment_id}>{row.name}</option>)}
                </select>
              </label>
              <button className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Ver estadísticas</button>
              {selected && <Link href="/dashboard/statistics" className="px-2 py-2 text-sm font-semibold text-primary">Ver todas</Link>}
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-border bg-card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Eye className="size-5 text-primary" aria-hidden /> Vistas de la ficha</p>
              <p className="mt-2 text-3xl font-bold tabular-nums text-foreground">{formatCount.format(total.views)}</p>
            </article>
            <article className="rounded-2xl border border-border bg-card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><MessageCircle className="size-5 text-primary" aria-hidden /> Clics en WhatsApp</p>
              <p className="mt-2 text-3xl font-bold tabular-nums text-foreground">{formatCount.format(total.clicks)}</p>
            </article>
          </div>

          {visible.length > 1 && (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-sm text-foreground">
                <thead className="border-b border-border bg-muted/50 text-left">
                  <tr>
                    <th scope="col" className="p-3">Ficha</th>
                    <th scope="col" className="p-3 text-right">Vistas</th>
                    <th scope="col" className="p-3 text-right">Clics en WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visible.map((row) => (
                    <tr key={row.establishment_id}>
                      <th scope="row" className="p-3 text-left font-medium">{row.name}</th>
                      <td className="p-3 text-right tabular-nums">{formatCount.format(row.views)}</td>
                      <td className="p-3 text-right tabular-nums">{formatCount.format(row.whatsapp_clicks)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-sm leading-6 text-muted-foreground">
            Las vistas repetidas desde una misma pestaña se agrupan durante 30 minutos. Un clic en WhatsApp indica que alguien abrió el enlace de contacto.
          </p>
        </>
      )}
    </section>
  );
}
