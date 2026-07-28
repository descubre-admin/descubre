import {
  ArrowRight,
  Building2,
  Camera,
  CircleCheckBig,
  Clock3,
  Eye,
  Images,
  FilePenLine,
  LogOut,
  Plus,
  Sparkles,
} from "lucide-react";
import { redirect } from "next/navigation";

import { logout } from "@/actions/authActions";
import { EstablishmentCard } from "@/components/dashboard/EstablishmentCard";
import { ActionLink } from "@/components/ui/action-link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatCard } from "@/components/ui/stat-card";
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

  if (profileError || !profile) {
    throw new Error(
      `Could not load profile: ${
        profileError?.message ??
        "Profile not found"
      }`,
    );
  }

  const totalCount = establishments.length;

  const publishedCount = establishments.filter(
    (establishment) =>
      establishment.status === "published",
  ).length;

  const reviewCount = establishments.filter(
    (establishment) =>
      establishment.status === "pending_review",
  ).length;

  const draftCount = establishments.filter(
    (establishment) =>
      establishment.status === "draft",
  ).length;

  const inactiveCount = establishments.filter(
    (establishment) =>
      ["paused", "rejected", "suspended"].includes(
        establishment.status,
      ),
  ).length;

  const attentionCount =
    draftCount + inactiveCount;

  const attentionHelper =
    getAttentionHelper(
      draftCount,
      inactiveCount,
    );

  const priorityEstablishment =
    establishments.find((establishment) =>
      ["rejected", "draft", "paused"].includes(
        establishment.status,
      ),
    ) ?? null;

  const latestEstablishment =
    establishments[0] ?? null;

  const summaryItems = [
    {
      label: "Total",
      value: totalCount,
      helper: formatEstablishmentCount(totalCount),
      icon: Building2,
    },
    {
      label: "Publicados",
      value: publishedCount,
      helper:
        publishedCount === 1
          ? "visible al público"
          : "visibles al público",
      icon: Eye,
    },
    {
      label: "En revisión",
      value: reviewCount,
      helper:
        reviewCount === 1
          ? "pendiente de aprobación"
          : "pendientes de aprobación",
      icon: Clock3,
    },
    {
      label:
        attentionCount > 0
          ? "Requieren atención"
          : "Estado general",
      value:
        attentionCount > 0
          ? attentionCount
          : "Al día",
      helper: attentionHelper,
      icon:
        attentionCount > 0
          ? FilePenLine
          : CircleCheckBig,
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <PageHeader
          eyebrow="Panel del propietario"
          title={
            <>
              Hola, {profile.first_name}
            </>
          }
          description={
            <p>
              Administrá tus establecimientos,
              revisá su estado y mantené tus
              publicaciones actualizadas.
            </p>
          }
          actions={
            <>
              <ActionLink
                href="/dashboard/establishments/new"
                size="lg"
                className="bg-slate-950 text-white shadow-sm hover:bg-slate-800"
              >
                <Plus
                  className="size-4"
                  aria-hidden="true"
                />

                Nuevo establecimiento
              </ActionLink>

              <form action={logout}>
                <Button
                  type="submit"
                  variant="outline"
                  size="lg"
                  className="w-full border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-950 sm:w-auto"
                >
                  <LogOut
                    className="size-4"
                    aria-hidden="true"
                  />

                  Cerrar sesión
                </Button>
              </form>
            </>
          }
        >
          <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {summaryItems.map((item) => (
              <StatCard
                key={item.label}
                {...item}
              />
            ))}
          </div>
        </PageHeader>

        {totalCount > 0 && (
          <section className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <NextStepCard
              priorityEstablishment={
                priorityEstablishment
              }
              publishedCount={publishedCount}
            />

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
                  <Sparkles
                    className="size-5"
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <h2 className="font-bold text-slate-950">
                    Acciones rápidas
                  </h2>
                  <p className="text-sm text-slate-500">
                    Atajos para las tareas más frecuentes.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <QuickAction
                  href="/dashboard/establishments/new"
                  icon={Plus}
                  label="Nuevo establecimiento"
                />

                <QuickAction
                  href="/accommodations"
                  icon={Eye}
                  label="Explorar publicaciones"
                />

                {latestEstablishment && (
                  <>
                    <QuickAction
                      href={`/dashboard/establishments/${latestEstablishment.id}`}
                      icon={Building2}
                      label="Administrar el último"
                    />

                    <QuickAction
                      href={`/dashboard/establishments/${latestEstablishment.id}/photos`}
                      icon={Images}
                      label="Gestionar sus fotos"
                    />
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="mt-8">
          <SectionHeading
            title="Mis establecimientos"
            description={
              totalCount === 0
                ? "Todavía no tenés establecimientos cargados."
                : totalCount === 1
                  ? "Tenés 1 establecimiento para administrar."
                  : `Tenés ${totalCount} establecimientos para administrar.`
            }
          />

          {totalCount > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {establishments.map(
                (establishment) => (
                  <EstablishmentCard
                    key={establishment.id}
                    establishment={
                      establishment
                    }
                  />
                ),
              )}
            </div>
          ) : (
            <EmptyState
              className="mt-6"
              icon={Building2}
              title="Creá tu primer establecimiento"
              description="Completá los datos básicos, agregá fotos y prepará tu primera publicación para aparecer en Descubre."
              action={
                <ActionLink
                  href="/dashboard/establishments/new"
                  size="lg"
                  className="bg-slate-950 text-white shadow-sm hover:bg-slate-800"
                >
                  <Plus
                    className="size-4"
                    aria-hidden="true"
                  />

                  Crear establecimiento
                </ActionLink>
              }
            />
          )}
        </section>
      </div>
    </main>
  );
}

function formatEstablishmentCount(
  count: number,
): string {
  return count === 1
    ? "establecimiento"
    : "establecimientos";
}

function getAttentionHelper(
  draftCount: number,
  inactiveCount: number,
): string {
  if (
    draftCount > 0 &&
    inactiveCount > 0
  ) {
    return `${draftCount} ${
      draftCount === 1
        ? "borrador"
        : "borradores"
    } · ${inactiveCount} ${
      inactiveCount === 1
        ? "inactivo"
        : "inactivos"
    }`;
  }

  if (draftCount > 0) {
    return `${draftCount} ${
      draftCount === 1
        ? "borrador para completar"
        : "borradores para completar"
    }`;
  }

  if (inactiveCount > 0) {
    return `${inactiveCount} ${
      inactiveCount === 1
        ? "establecimiento inactivo"
        : "establecimientos inactivos"
    }`;
  }

  return "No hay publicaciones pendientes";
}

type NextStepCardProps = {
  priorityEstablishment:
    | Awaited<
        ReturnType<
          typeof getManagedEstablishments
        >
      >[number]
    | null;
  publishedCount: number;
};

function NextStepCard({
  priorityEstablishment,
  publishedCount,
}: NextStepCardProps) {
  const hasPriority = Boolean(
    priorityEstablishment,
  );

  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-sm sm:p-7">
      <div
        className="absolute -right-16 -top-20 size-52 rounded-full bg-sky-400/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-sky-200 ring-1 ring-white/10">
            {hasPriority ? (
              <FilePenLine
                className="size-5"
                aria-hidden="true"
              />
            ) : (
              <CircleCheckBig
                className="size-5"
                aria-hidden="true"
              />
            )}
          </span>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
              Próximo paso recomendado
            </p>

            <h2 className="mt-2 text-xl font-bold sm:text-2xl">
              {priorityEstablishment
                ? `Continuá con ${priorityEstablishment.name}`
                : "Tus publicaciones están al día"}
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              {priorityEstablishment
                ? getPriorityDescription(
                    priorityEstablishment.status,
                  )
                : publishedCount > 0
                  ? "Revisá cómo se ven públicamente y mantené sus datos y fotografías actualizados."
                  : "Ya no tenés borradores pendientes. Podés crear otro establecimiento cuando lo necesites."}
            </p>
          </div>
        </div>

        <div className="mt-6">
          {priorityEstablishment ? (
            <ActionLink
              href={`/dashboard/establishments/${priorityEstablishment.id}`}
              className="bg-white text-slate-950 shadow-sm hover:bg-slate-100"
            >
              Continuar ahora

              <ArrowRight
                className="size-4"
                aria-hidden="true"
              />
            </ActionLink>
          ) : (
            <ActionLink
              href={
                publishedCount > 0
                  ? "/accommodations"
                  : "/dashboard/establishments/new"
              }
              className="bg-white text-slate-950 shadow-sm hover:bg-slate-100"
            >
              {publishedCount > 0
                ? "Ver publicaciones"
                : "Crear establecimiento"}

              <ArrowRight
                className="size-4"
                aria-hidden="true"
              />
            </ActionLink>
          )}
        </div>
      </div>
    </div>
  );
}

type QuickActionProps = {
  href: string;
  icon: typeof Camera;
  label: string;
};

function QuickAction({
  href,
  icon: Icon,
  label,
}: QuickActionProps) {
  return (
    <ActionLink
      href={href}
      variant="outline"
      className="h-auto min-h-12 justify-start gap-3 rounded-2xl border-slate-200 px-4 py-3 text-left text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon
          className="size-4"
          aria-hidden="true"
        />
      </span>

      <span className="leading-5">{label}</span>
    </ActionLink>
  );
}

function getPriorityDescription(
  status:
    | "draft"
    | "rejected"
    | "paused"
    | "pending_review"
    | "published"
    | "suspended",
): string {
  switch (status) {
    case "draft":
      return "Completá la información y las fotografías para dejar la publicación lista.";

    case "rejected":
      return "Revisá las observaciones y corregí la publicación antes de volver a enviarla.";

    case "paused":
      return "Revisá sus datos y volvé a publicarla cuando esté disponible.";

    default:
      return "Revisá el estado y mantené la información actualizada.";
  }
}

