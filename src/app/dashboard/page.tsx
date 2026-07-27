import {
  Building2,
  CirclePause,
  Clock3,
  FilePenLine,
  Plus,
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

  const [{ data: profile, error: profileError }, establishments] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("first_name, last_name, role")
        .eq("id", user.id)
        .single<Profile>(),
      getManagedEstablishments(user.id),
    ]);

  if (profileError || !profile) {
    throw new Error(
      `Could not load profile: ${profileError?.message ?? "Profile not found"}`,
    );
 }

  const publishedCount = establishments.filter(
    (establishment) => establishment.status === "published",
  ).length;
  const reviewCount = establishments.filter(
    (establishment) => establishment.status === "pending_review",
  ).length;
  const draftCount = establishments.filter(
    (establishment) => establishment.status === "draft",
  ).length;
  const inactiveCount = establishments.filter((establishment) =>
    ["paused", "rejected", "suspended"].includes(establishment.status),
  ).length;

  const attentionCount = draftCount + inactiveCount;

  const summaryItems = [
    {
      label: "Total",
      value: establishments.length,
      helper: "establecimientos",
      icon: Building2,
    },
    {
      label: "Publicados",
      value: publishedCount,
      helper: "visibles al público",
      icon: Building2,
    },
    {
      label: "En revisión",
      value: reviewCount,
      helper: "pendientes de aprobación",
      icon: Clock3,
    },
    {
      label: "Requieren atención",
      value: attentionCount,
      helper:
        draftCount > 0 && inactiveCount > 0
          ? `${draftCount} borradores · ${inactiveCount} inactivos`
          : draftCount > 0
            ? `${draftCount} para completar`
            : inactiveCount > 0
              ? `${inactiveCount} inactivos`
              : "todo al día",
      icon: attentionCount > 0 ? FilePenLine : CirclePause,
    },
  ];

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <PageHeader
          eyebrow="Panel del propietario"
          title={<>Hola, {profile.first_name}</>}
          description={
            <p>
              Administrá tus establecimientos, revisá su estado y mantené tus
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
                <Plus className="size-4" />
                Nuevo establecimiento
              </ActionLink>

              <form action={logout}>
                <Button
                  type="submit"
                  variant="outline"
                  size="lg"
                  className="w-full text-slate-700 sm:w-auto"
                >
                  Cerrar sesión
                </Button>
              </form>
            </>
          }
        >
          {establishments.length > 0 && (
            <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {summaryItems.map((item) => (
                <StatCard key={item.label} {...item} />
              ))}
            </div>
          )}
        </PageHeader>

        <div className="mt-8">
          <SectionHeading
            title="Mis establecimientos"
            description={
              establishments.length === 1
                ? "Tenés 1 establecimiento para administrar."
                : `Tenés ${establishments.length} establecimientos para administrar.`
            }
          />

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
            <EmptyState
              className="mt-6"
              icon={Building2}
              title="Creá tu primer establecimiento"
              description="Completá los datos básicos, agregá fotos y prepará tu primera publicación para aparecer en Descubre."
              action={
                <ActionLink
                  href="/dashboard/establishments/new"
                  size="lg"
                  className="bg-slate-950 text-white hover:bg-slate-800"
                >
                  <Plus className="size-4" />
                  Crear establecimiento
                </ActionLink>
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}
