import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

type EstablishmentPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    message?: string;
  }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
  status: string;
  short_description: string | null;
};

export default async function EstablishmentPage({
  params,
  searchParams,
}: EstablishmentPageProps) {
  const { id } = await params;
  const { message } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: establishment, error } =
    await supabase
      .from("establishments")
      .select(
        "id, name, status, short_description",
      )
      .eq("id", id)
      .single<EstablishmentRow>();

  if (error || !establishment) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft className="size-4" />
        Volver al panel
      </Link>

      {message && (
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <p>{message}</p>
        </div>
      )}

      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
          Administración
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-950">
          {establishment.name}
        </h1>

        <p className="mt-3 text-slate-600">
          {establishment.short_description ??
            "Todavía no agregaste una descripción corta."}
        </p>

        <div className="mt-8 rounded-xl border border-dashed bg-slate-50 p-6">
          <p className="font-medium text-slate-950">
            Estado: {establishment.status}
          </p>

          <p className="mt-2 text-sm text-slate-600">
            En el próximo bloque agregaremos los datos específicos de la categoría.
          </p>
        </div>
      </div>
    </section>
  );
}