import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CirclePause,
  Plus,
  Save,
  Tags,
} from "lucide-react";

import {
  createRubricAction,
  toggleRubricAction,
  updateRubricAction,
} from "@/actions/adminRubricActions";
import { reviewRubricRequestAction } from "@/actions/rubricRequestActions";
import { createClient } from "@/lib/supabase/server";

type AdminRubricsPageProps = {
  searchParams: Promise<{
    message?: string;
    error?: string;
  }>;
};

type RubricRequestRow = {
  id: string;
  requested_name: string;
  created_at: string;
  categories: {
    slug: string;
    name: string;
  };
};

type RubricRow = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  display_order: number;
  categories: {
    slug: string;
    name: string;
  };
};

const categoryLabels: Record<string, string> = {
  accommodations: "Alojamientos",
  businesses: "Comercios",
  services: "Servicios",
};

const categoryOrder = [
  "accommodations",
  "businesses",
  "services",
];

export default async function AdminRubricsPage({
  searchParams,
}: AdminRubricsPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin" }>();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const [{ message, error }, rubricsResult, requestsResult] = await Promise.all([
    searchParams,
    supabase
      .from("establishment_rubrics")
      .select(`
        id,
        name,
        slug,
        is_active,
        display_order,
        categories!inner (
          slug,
          name
        )
      `)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true })
      .overrideTypes<RubricRow[], { merge: false }>(),
    supabase
      .from("establishment_rubric_requests")
      .select(`
        id,
        requested_name,
        created_at,
        categories!inner (
          slug,
          name
        )
      `)
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .overrideTypes<RubricRequestRow[], { merge: false }>(),
  ]);

  if (rubricsResult.error) {
    console.error("Could not load admin rubrics:", rubricsResult.error);
  }

  const rubrics = rubricsResult.data ?? [];
  const pendingRequests = requestsResult.data ?? [];

  if (requestsResult.error) {
    console.error("Could not load rubric requests:", requestsResult.error);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#127D8B] hover:text-[#0F6975]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al panel
        </Link>

        <div className="mt-4">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
            Administración
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
            Rubros de publicaciones
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Creá y mantené los rubros que los usuarios pueden elegir al cargar
            alojamientos, comercios y servicios. Desactivar un rubro lo oculta
            para nuevas selecciones sin borrar las publicaciones que ya lo usan.
          </p>
        </div>
      </div>

      {message ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <section className="rounded-3xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-amber-700">Solicitudes</p>
            <h2 className="text-xl font-bold text-[#0D2B45]">
              Rubros solicitados
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Revisá las propuestas antes de incorporarlas al catálogo.
            </p>
          </div>
          <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {pendingRequests.length} pendientes
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {pendingRequests.length === 0 ? (
            <p className="rounded-xl bg-white px-4 py-5 text-center text-sm text-slate-500">
              No hay solicitudes pendientes.
            </p>
          ) : (
            pendingRequests.map((request) => {
              return (
                <article
                  key={request.id}
                  className="flex flex-col gap-4 rounded-2xl border border-amber-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-[#0D2B45]">
                        {request.requested_name}
                      </p>
                      <span className="rounded-full bg-[#EAF7F7] px-2.5 py-1 text-xs font-semibold text-[#0F6975]">
                        {categoryLabels[request.categories.slug] ?? request.categories.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Intl.DateTimeFormat("es-AR", {
                        dateStyle: "medium",
                      }).format(new Date(request.created_at))}
                    </p>
                  </div>

                  <form
                    action={reviewRubricRequestAction}
                    className="flex shrink-0 gap-2"
                  >
                    <input type="hidden" name="requestId" value={request.id} />
                    <button
                      type="submit"
                      name="decision"
                      value="reject"
                      className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Rechazar
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="approve"
                      className="rounded-xl bg-[#127D8B] px-3.5 py-2 text-sm font-bold text-white transition hover:bg-[#0F6975]"
                    >
                      Aprobar
                    </button>
                  </form>
                </article>
              );
            })
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF7F7] text-[#127D8B]">
            <Plus className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#0D2B45]">
              Crear nuevo rubro
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              El identificador interno se genera automáticamente desde el nombre.
            </p>
          </div>
        </div>

        <form
          action={createRubricAction}
          className="mt-5 grid gap-4 md:grid-cols-[1fr_1.5fr_120px_auto] md:items-end"
        >
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">
              Tipo de publicación
            </span>
            <select
              name="categorySlug"
              required
              defaultValue="businesses"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
            >
              <option value="accommodations">Alojamientos</option>
              <option value="businesses">Comercios</option>
              <option value="services">Servicios</option>
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">
              Nombre
            </span>
            <input
              name="name"
              required
              minLength={2}
              maxLength={60}
              placeholder="Ej. Panadería"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">
              Orden
            </span>
            <input
              type="number"
              name="displayOrder"
              min={0}
              max={9999}
              step={1}
              defaultValue={0}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
            />
          </label>

          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-4 text-sm font-bold text-white transition hover:bg-[#0F6975]"
          >
            <Plus className="size-4" />
            Crear
          </button>
        </form>
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        {categoryOrder.map((categorySlug) => {
          const categoryRubrics = rubrics.filter(
            (rubric) => rubric.categories.slug === categorySlug,
          );
          const activeCount = categoryRubrics.filter(
            (rubric) => rubric.is_active,
          ).length;

          return (
            <section
              key={categorySlug}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Tags className="size-5 text-[#127D8B]" />
                    <h2 className="font-bold text-[#0D2B45]">
                      {categoryLabels[categorySlug]}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#EAF7F7] px-2.5 py-1 text-xs font-bold text-[#0F6975]">
                    {activeCount} activos
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {categoryRubrics.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-slate-500">
                    Todavía no hay rubros.
                  </p>
                ) : (
                  categoryRubrics.map((rubric) => (
                    <div key={rubric.id} className="p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            rubric.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {rubric.is_active ? (
                            <CheckCircle2 className="size-3.5" />
                          ) : (
                            <CirclePause className="size-3.5" />
                          )}
                          {rubric.is_active ? "Activo" : "Inactivo"}
                        </span>

                        <span className="text-xs text-slate-400">
                          {rubric.slug}
                        </span>
                      </div>

                      <form
                        action={updateRubricAction}
                        className="grid grid-cols-[1fr_78px_auto] gap-2"
                      >
                        <input
                          type="hidden"
                          name="rubricId"
                          value={rubric.id}
                        />
                        <input
                          name="name"
                          required
                          minLength={2}
                          maxLength={60}
                          defaultValue={rubric.name}
                          className="min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0D2B45] outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
                        />
                        <input
                          type="number"
                          name="displayOrder"
                          min={0}
                          max={9999}
                          step={1}
                          defaultValue={rubric.display_order}
                          aria-label={`Orden de ${rubric.name}`}
                          className="w-full rounded-lg border border-slate-300 px-2 py-2 text-center text-sm outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
                        />
                        <button
                          type="submit"
                          aria-label={`Guardar ${rubric.name}`}
                          title="Guardar cambios"
                          className="inline-flex size-10 items-center justify-center rounded-lg border border-[#127D8B]/20 bg-[#EAF7F7] text-[#0F6975] transition hover:bg-[#DDF2F1]"
                        >
                          <Save className="size-4" />
                        </button>
                      </form>

                      <form
                        action={toggleRubricAction}
                        className="mt-2"
                      >
                        <input
                          type="hidden"
                          name="rubricId"
                          value={rubric.id}
                        />
                        <input
                          type="hidden"
                          name="nextActive"
                          value={rubric.is_active ? "false" : "true"}
                        />
                        <button
                          type="submit"
                          className={`text-xs font-semibold transition hover:underline ${
                            rubric.is_active
                              ? "text-slate-500"
                              : "text-[#127D8B]"
                          }`}
                        >
                          {rubric.is_active
                            ? "Desactivar rubro"
                            : "Volver a activar"}
                        </button>
                      </form>
                    </div>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
