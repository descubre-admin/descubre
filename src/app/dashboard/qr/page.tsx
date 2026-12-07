import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardQrGenerator } from "@/components/qr/DashboardQrGenerator";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getAccommodationPortfolio } from "@/services/accommodationPortfolioService";

type BusinessRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  cities: { slug: string } | { slug: string }[] | null;
};

type FlyerRow = {
  id: string;
  title: string;
  establishment_id: string;
  establishments: { name: string } | { name: string }[] | null;
};

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

export default async function DashboardQrPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [portfolio, businessesResult, flyersResult, menuItemsResult] = await Promise.all([
    getAccommodationPortfolio(user.id),
    supabase
      .from("establishments")
      .select("id, name, slug, status, cities(slug), categories!inner(slug), establishment_members!inner(user_id, role)")
      .eq("categories.slug", "businesses")
      .eq("establishment_members.user_id", user.id)
      .in("establishment_members.role", ["owner", "manager"])
      .order("name")
      .overrideTypes<BusinessRow[], { merge: false }>(),
    supabase
      .from("business_flyers")
      .select("id, title, establishment_id, establishments!inner(name, establishment_members!inner(user_id, role))")
      .eq("status", "published")
      .eq("establishments.establishment_members.user_id", user.id)
      .in("establishments.establishment_members.role", ["owner", "manager"])
      .order("created_at", { ascending: false })
      .overrideTypes<FlyerRow[], { merge: false }>(),
    supabase
      .from("business_menu_items")
      .select("establishment_id")
      .overrideTypes<Array<{ establishment_id: string }>, { merge: false }>(),
  ]);

  const targets: Array<{
    id: string;
    label: string;
    description: string;
    path: string;
    kind: "portfolio" | "business" | "offer" | "menu";
  }> = [];

  const publishedIds = (businessesResult.data ?? [])
    .filter((business) => business.status === "published").map(({ id }) => id);
  const { data: menuFiles } = publishedIds.length
    ? await createAdminClient().from("business_menu_files").select("establishment_id")
        .in("establishment_id", publishedIds)
    : { data: [] };
  const businessIdsWithMenu = new Set(
    [...(menuItemsResult.data ?? []), ...(menuFiles ?? [])].map((item) => item.establishment_id),
  );

  if (portfolio?.is_public && portfolio.slug) {
    targets.push({
      id: `portfolio-${portfolio.slug}`,
      label: portfolio.title || "Mi portafolio",
      description: "Portafolio público de alojamientos",
      path: `/p/${portfolio.slug}`,
      kind: "portfolio",
    });
  }

  for (const business of businessesResult.data ?? []) {
    const city = first(business.cities);
    if (!city?.slug) continue;
    targets.push({
      id: `business-${business.id}`,
      label: business.name,
      description: "Perfil público y catálogo del comercio",
      path: `/${city.slug}/businesses/${business.slug}`,
      kind: "business",
    });
  }

  for (const business of businessesResult.data ?? []) {
    if (business.status !== "published" || !businessIdsWithMenu.has(business.id)) continue;
    targets.push({
      id: `menu-${business.id}`,
      label: `${business.name} · Menú`,
      description: "Menú digital para mesas, mostrador o redes",
      path: `/menu/${business.id}`,
      kind: "menu",
    });
  }

  for (const flyer of flyersResult.data ?? []) {
    const business = first(flyer.establishments);
    targets.push({
      id: `offer-${flyer.id}`,
      label: flyer.title,
      description: business?.name ? `Folleto publicado · ${business.name}` : "Folleto publicado",
      path: `/offers/${flyer.id}`,
      kind: "offer",
    });
  }

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Herramientas</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">Mi QR</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            Generá un QR para tu portafolio, comercio, menú digital o folleto publicado y usalo en carteles, mesas, mostradores o impresos.
          </p>
        </header>

        <Link href="/dashboard/menu" className="mt-4 inline-flex rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-primary">
          Crear o editar una carta
        </Link>

        <div className="mt-8">
          <DashboardQrGenerator targets={targets} />
        </div>
      </section>
    </main>
  );
}
