import Link from "next/link";
import { ArrowRight, ImageIcon, PackageSearch, Plus, Store } from "lucide-react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getManagedEstablishments } from "@/services/establishmentService";

export default async function DashboardCatalogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const establishments = await getManagedEstablishments(user.id);
  const businesses = establishments.filter(
    (establishment) => establishment.categorySlug === "businesses",
  );

  if (businesses.length === 1) {
    redirect(`/dashboard/establishments/${businesses[0].id}/catalog`);
  }

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
              <PackageSearch className="size-4" aria-hidden />
              Catálogo digital
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
              Elegí el comercio
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Administrá productos y precios desde una sección propia de Descubre.
              Elegí qué comercio querés gestionar.
            </p>
          </div>

          <Link
            href="/dashboard/establishments/new?category=businesses"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0D2B45]"
          >
            <Plus className="size-4" aria-hidden />
            Nuevo comercio
          </Link>
        </header>

        {businesses.length > 0 ? (
          <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {businesses.map((business) => (
              <Link
                key={business.id}
                href={`/dashboard/establishments/${business.id}/catalog`}
                className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#127D8B]/40 hover:shadow-xl hover:shadow-[#127D8B]/10"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  {business.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={business.coverImageUrl}
                      alt={business.coverImageAlt ?? business.name}
                      className="size-full object-cover transition duration-500 group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-[#E7F5F5] to-slate-100 text-[#127D8B]">
                      <ImageIcon className="size-10" aria-hidden />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2B45]/65 via-transparent to-transparent" aria-hidden />
                  <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#127D8B] shadow-sm">
                    {business.cityName}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#127D8B]">
                        Comercio
                      </p>
                      <h2 className="mt-1 truncate text-xl font-bold text-[#0D2B45]">
                        {business.name}
                      </h2>
                    </div>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F5F5] text-[#127D8B] transition group-hover:bg-[#127D8B] group-hover:text-white">
                      <ArrowRight className="size-5" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    Ver y administrar el catálogo de este comercio.
                  </p>
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <section className="mt-8 flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#E7F5F5] text-[#127D8B]">
              <Store className="size-8" aria-hidden />
            </span>
            <h2 className="mt-5 text-xl font-bold text-[#0D2B45]">
              Primero necesitás un comercio
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              Cuando tengas un comercio en Descubre, desde acá vas a poder entrar directamente a su catálogo digital.
            </p>
            <Link
              href="/dashboard/establishments/new?category=businesses"
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-5 text-sm font-semibold text-white transition hover:bg-[#0D2B45]"
            >
              <Plus className="size-4" aria-hidden />
              Crear comercio
            </Link>
          </section>
        )}
      </section>
    </main>
  );
}
