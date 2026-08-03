import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BedDouble, Store } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { getManagedEstablishments } from "@/services/establishmentService";

export default async function SelectPromotionEstablishmentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const establishments = await getManagedEstablishments(user.id);

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/dashboard?section=promociones"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#0D2B45]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver a promociones
        </Link>

        <header className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
            Nueva promoción
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
            ¿Qué querés promocionar?
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Primero elegí el comercio o alojamiento al que pertenecerá la promoción.
          </p>
        </header>

        {establishments.length > 0 ? (
          <section className="mt-8 grid gap-4 md:grid-cols-2">
            {establishments.map((establishment) => {
              const isAccommodation =
                establishment.categorySlug === "accommodations";
              const Icon = isAccommodation ? BedDouble : Store;

              return (
                <Link
                  key={establishment.id}
                  href={`/dashboard/establishments/${establishment.id}/promotions/new`}
                  className="group flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#127D8B]/40 hover:shadow-md"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#E7F5F5] text-[#127D8B]">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold text-[#0D2B45]">
                      {establishment.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {establishment.categoryName} · {establishment.cityName}
                    </p>
                  </div>
                </Link>
              );
            })}
          </section>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-[#0D2B45]">
              Primero necesitás un establecimiento
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Creá un comercio o alojamiento antes de publicar una promoción.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
