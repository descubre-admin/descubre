import { redirect } from "next/navigation";

import { logout } from "@/actions/authActions";
import { createClient } from "@/lib/supabase/server";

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

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("first_name, last_name, role")
    .eq("id", user.id)
    .single<Profile>();

  if (error) {
    throw new Error(
      `Could not load profile: ${error.message}`,
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 rounded-2xl border bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
            Panel del propietario
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-950">
            Hola, {profile.first_name}
          </h1>

          <p className="mt-2 text-slate-600">
            Desde acá vas a administrar tus establecimientos.
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {user.email}
          </p>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="rounded-lg border px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cerrar sesión
          </button>
        </form>
      </div>

      <div className="mt-8 rounded-2xl border border-dashed bg-slate-50 p-10 text-center">
        <h2 className="text-xl font-semibold text-slate-950">
          Todavía no tenés establecimientos
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          En el siguiente paso agregaremos el formulario para crear el primero.
        </p>
      </div>
    </section>
  );
}