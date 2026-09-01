import Link from "next/link";
import { ArrowLeft, MessageCircle, Store, Tags, Utensils } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getBusinessAnalytics } from "@/services/businessAnalyticsService";

export default async function BusinessStatisticsPage({ params }: { params: Promise<{ establishmentId: string }> }) {
  const { establishmentId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: membership }, { data: business }, analytics] = await Promise.all([
    supabase.from("establishment_members").select("role").eq("establishment_id", establishmentId).eq("user_id", user.id).in("role", ["owner","manager"]).maybeSingle(),
    supabase.from("establishments").select("name").eq("id", establishmentId).single(),
    getBusinessAnalytics(establishmentId),
  ]);
  if (!membership || !business) notFound();

  const cards = [
    { label: "Vistas del catálogo", value: analytics.catalogViews, description: "Personas que abrieron tu catálogo.", icon: Store },
    { label: "Clics a WhatsApp", value: analytics.whatsappClicks, description: "Consultas iniciadas desde productos.", icon: MessageCircle },
    { label: "Vistas de folletos", value: analytics.flyerViews, description: "Aperturas de tus folletos publicados.", icon: Tags },
    { label: "Vistas del menú", value: analytics.menuViews, description: "Personas que abrieron tu menú digital.", icon: Utensils },
  ];

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/dashboard/statistics" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Estadísticas</Link>
        <div className="mt-6"><p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Últimos 30 días</p><h1 className="mt-2 text-3xl font-black text-foreground">{business.name}</h1><p className="mt-2 text-muted-foreground">Resultados generados por las herramientas públicas de Descubre.</p></div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, description, icon: Icon }) => (
            <article key={label} className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm"><span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span><p className="mt-5 text-3xl font-black text-foreground">{value}</p><h2 className="mt-1 font-bold text-foreground">{label}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></article>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-primary/15 bg-secondary/40 p-5"><p className="text-sm font-bold text-primary">Tasa de consulta</p><p className="mt-1 text-2xl font-black text-foreground">{analytics.contactRate}%</p><p className="mt-1 text-sm text-muted-foreground">Clics a WhatsApp en relación con las vistas del catálogo.</p></div>

        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm"><h2 className="font-black text-foreground">Productos que más consultas generan</h2>{analytics.topProducts.length ? <div className="mt-4 divide-y divide-border/60">{analytics.topProducts.map((item, index) => <div key={item.id} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="text-sm font-black text-primary">#{index + 1}</span><span className="font-semibold text-foreground">{item.name}</span></div><span className="text-sm font-bold text-muted-foreground">{item.clicks} clics</span></div>)}</div> : <p className="mt-4 text-sm text-muted-foreground">Todavía no hay consultas registradas.</p>}</section>
          <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm"><h2 className="font-black text-foreground">Folletos más vistos</h2>{analytics.topFlyers.length ? <div className="mt-4 divide-y divide-border/60">{analytics.topFlyers.map((item, index) => <div key={item.id} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="text-sm font-black text-primary">#{index + 1}</span><span className="font-semibold text-foreground">{item.title}</span></div><span className="text-sm font-bold text-muted-foreground">{item.views} vistas</span></div>)}</div> : <p className="mt-4 text-sm text-muted-foreground">Todavía no hay vistas de folletos registradas.</p>}</section>
        </div>
      </section>
    </main>
  );
}
