import Link from "next/link";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";

import { logout } from "@/actions/authActions";
import { EstablishmentCard } from "@/components/dashboard/EstablishmentCard";
import { createClient } from "@/lib/supabase/server";
import { getManagedEstablishments } from "@/services/establishmentService";

type Profile = {
  first_name: string;
  last_name: string;
  role: "owner" | "admin";
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profile, error: profileError },
    establishments,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("first_name, last_name, role")
      .eq("id", user.id)
      .single<Profile>(),

    getManagedEstablishments(user.id),
  ]);

  if (profileError) {
    throw new Error(
      `Could not load profile: ${profileError.message}`,
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
            Panel del propietario
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            Hola, {profile.first_name}
          </h1>

          <p className="mt-2 text-slate-600">
            Administrá tus establecimientos y publicaciones.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/establishments/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Plus className="size-4" />
            Nuevo establecimiento
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              Mis establecimientos
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              {establishments.length === 1
                ? "Tenés 1 establecimiento."
                : `Tenés ${establishments.length} establecimientos.`}
            </p>
          </div>
        </div>

        {establishments.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {establishments.map((establishment) => (
              <EstablishmentCard
                key={establishment.id}
                establishment={establishment}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed bg-slate-50 p-10 text-center">
            <h2 className="text-xl font-semibold text-slate-950">
              Todavía no tenés establecimientos
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Creá tu primera publicación para comenzar a mostrar tu negocio en Descubre.
            </p>

            <Link
              href="/dashboard/establishments/new"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white"
            >
              <Plus className="size-4" />
              Crear establecimiento
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}