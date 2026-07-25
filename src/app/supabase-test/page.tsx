import { createClient } from "@/lib/supabase/server";

export default async function SupabaseTestPage() {
  const supabase = await createClient();

  const { error } = await supabase.auth.getSession();

  const isConnected = !error;

  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
        System status
      </p>

      <h1 className="mt-3 text-3xl font-bold text-slate-950">
        Supabase connection
      </h1>

      <div className="mt-8 rounded-xl border bg-white p-6">
        <p className="font-medium text-slate-950">
          {isConnected
            ? "Supabase está conectado correctamente."
            : "No se pudo conectar con Supabase."}
        </p>

        {error && (
          <p className="mt-3 text-sm text-red-600">
            {error.message}
          </p>
        )}
      </div>
    </section>
  );
}