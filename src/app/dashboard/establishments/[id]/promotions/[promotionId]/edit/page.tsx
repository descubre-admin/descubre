import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
} from "lucide-react";

import { updatePromotionAction } from "@/actions/promotionActions";
import { PromotionForm } from "@/components/promotions/PromotionForm";
import { getPromotion } from "@/services/promotionService";

type EditPromotionPageProps = {
  params: Promise<{
    id: string;
    promotionId: string;
  }>;
};

export default async function EditPromotionPage({
  params,
}: EditPromotionPageProps) {
  const {
    id: establishmentId,
    promotionId,
  } = await params;

  const promotion = await getPromotion(
    promotionId,
  );

  if (
    !promotion ||
    promotion.establishmentId !== establishmentId
  ) {
    notFound();
  }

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
              <Pencil
                className="size-6"
                aria-hidden="true"
              />
            </span>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                Editar promoción
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                {promotion.title}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Modificá los datos, la vigencia o el
                estado de la promoción.
              </p>
            </div>
          </div>
        </header>

        <div className="mt-8">
          <PromotionForm
            action={updatePromotionAction}
            establishmentId={establishmentId}
            promotion={promotion}
          />
        </div>
      </section>
    </main>
  );
}