import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Megaphone } from "lucide-react";

import { createPromotionAction } from "@/actions/promotionActions";
import { PromotionForm } from "@/components/promotions/PromotionForm";
import { canManageEstablishment } from "@/lib/establishmentAccess";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";
import { getEstablishmentForEdit } from "@/services/establishmentService";

type NewPromotionPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ carta?: string | string[] }>;
};

export default async function NewPromotionPage({
  params,
  searchParams,
}: NewPromotionPageProps) {
  const { id: establishmentId } = await params;
  const { carta } = await searchParams;

  const establishment =
    await getEstablishmentForEdit(
      establishmentId,
    );

  if (!establishment || !(await canManageEstablishment(establishmentId))) {
    notFound();
  }

  const menus = (await findBusinessMenus(establishmentId)).filter(({ content }) => content !== "empty");

  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href={`/dashboard/establishments/${establishmentId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Volver al establecimiento
        </Link>

        <header className="mt-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Megaphone
                className="size-6"
                aria-hidden="true"
              />
            </span>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                Nueva promoción
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                Crear promoción
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Creá una oferta, descuento o beneficio
                para destacar este establecimiento.
              </p>
            </div>
          </div>
        </header>

        <div className="mt-8">
          <PromotionForm
            action={createPromotionAction}
            establishmentId={establishmentId}
            menus={menus}
            initialMenuIds={menus.filter(({ id }) => id === carta).map(({ id }) => id)}
            establishment={{
              name: establishment.name,
              address: establishment.address,
              categoryName:
                establishment.category.name,
              categorySlug:
                establishment.category.slug,
            }}
          />
        </div>
      </section>
    </main>
  );
}