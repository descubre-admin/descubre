import Link from "next/link";
import { ArrowRight, LayoutDashboard, Store } from "lucide-react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getManagedEstablishments } from "@/services/establishmentService";

export default async function DashboardStatisticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const establishments = await getManagedEstablishments(user.id);
  const businesses = establishments.filter((item) => item.categorySlug === "businesses");
  if (businesses.length === 1) redirect(`/dashboard/statistics/${businesses[0].id}`);

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-primary"><LayoutDashboard className="size-4" />Estadísticas</div>
        <h1 className="mt-2 text-3xl font-black text-foreground">Elegí el comercio</h1>
        <p className="mt-2 text-muted-foreground">Mirá qué resultados está generando Descubre durante los últimos 30 días.</p>
        {businesses.length ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((business) => (
              <Link key={business.id} href={`/dashboard/statistics/${business.id}`} className="group flex items-center gap-4 rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition hover:border-primary/30 hover:shadow-md">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Store className="size-5" /></span>
                <div className="min-w-0 flex-1"><p className="truncate font-bold text-foreground">{business.name}</p><p className="mt-1 text-sm text-muted-foreground">Ver resultados</p></div>
                <ArrowRight className="size-5 text-primary" />
              </Link>
            ))}
          </div>
        ) : <div className="mt-7 rounded-2xl border border-dashed border-border bg-white p-8 text-center text-muted-foreground">Todavía no tenés comercios para medir.</div>}
      </section>
    </main>
  );
}
