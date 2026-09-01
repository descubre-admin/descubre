import Link from "next/link";
import { redirect } from "next/navigation";
import { Store, Tags } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type Row = { id: string; name: string };

export default async function OffersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("establishments")
    .select("id, name, categories!inner(slug), establishment_members!inner(user_id, role)")
    .eq("categories.slug", "businesses")
    .eq("establishment_members.user_id", user.id)
    .in("establishment_members.role", ["owner", "manager"])
    .order("name");

  const businesses = (data ?? []).map((row) => ({ id: row.id, name: row.name })) as Row[];
  if (businesses.length === 1) redirect(`/dashboard/offers/${businesses[0].id}`);

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Promoción</p>
        <h1 className="mt-2 text-3xl font-black text-foreground">Ofertas y folletos</h1>
        <p className="mt-2 text-muted-foreground">Elegí el comercio para administrar sus ofertas.</p>
        {businesses.length ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {businesses.map((business) => (
              <Link key={business.id} href={`/dashboard/offers/${business.id}`} className="flex items-center gap-4 rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition hover:border-primary/30 hover:shadow-md">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Store className="size-5" /></span>
                <div><p className="font-bold text-foreground">{business.name}</p><p className="mt-1 text-sm text-muted-foreground">Administrar folletos</p></div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-border bg-white p-8 text-center">
            <Tags className="mx-auto size-8 text-primary" />
            <p className="mt-3 font-bold">Primero necesitás un comercio.</p>
          </div>
        )}
      </section>
    </main>
  );
}
