import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { BusinessHoursForm } from "@/components/businesses/BusinessHoursForm";
import { createClient } from "@/lib/supabase/server";
import { getBusinessHours } from "@/services/businessHoursService";

type BusinessHoursPageProps = {
  params: Promise<{ id: string }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
  categories: { slug: string };
};

export default async function BusinessHoursPage({
  params,
}: BusinessHoursPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: establishment, error } = await supabase
    .from("establishments")
    .select(`
      id,
      name,
      categories!inner (slug)
    `)
    .eq("id", id)
    .maybeSingle<EstablishmentRow>();

  if (
    error ||
    !establishment ||
    establishment.categories.slug === "accommodations"
  ) {
    notFound();
  }

  const periods = await getBusinessHours(establishment.id);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/dashboard/establishments/${establishment.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Volver a la administración
      </Link>

      <div className="mt-8 max-w-2xl">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Clock className="size-6" aria-hidden />
        </div>
        <h1 className="mt-5 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          Horarios de {establishment.name}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Configurá uno o dos intervalos por día. Los horarios se mostrarán en la ficha pública del negocio.
        </p>
      </div>

      <div className="mt-8">
        <BusinessHoursForm
          establishmentId={establishment.id}
          initialPeriods={periods}
        />
      </div>
    </section>
  );
}
