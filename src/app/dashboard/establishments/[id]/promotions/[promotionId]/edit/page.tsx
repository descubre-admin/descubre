import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
} from "lucide-react";

import { uploadPromotionImage } from "@/actions/promotionImageActions";
import { updatePromotionAction } from "@/actions/promotionActions";
import { PromotionForm } from "@/components/promotions/PromotionForm";
import { PromotionImageUpload } from "@/components/promotions/PromotionImageUpload";
import {
  getPromotionImage,
  getPromotionImagePublicUrl,
} from "@/repositories/promotionImageRepository";
import { canManageEstablishment } from "@/lib/establishmentAccess";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";
import { getPromotion } from "@/services/promotionService";
import { getEstablishmentForEdit } from "@/services/establishmentService";

type EditPromotionPageProps = {
  params: Promise<{
    id: string;
    promotionId: string;
  }>;

  searchParams: Promise<{
    message?: string;
    error?: string;
  }>;
};

export default async function EditPromotionPage({
  params,
  searchParams,
}: EditPromotionPageProps) {
  const {
    id: establishmentId,
    promotionId,
  } = await params;

  const {
    message,
    error,
  } = await searchParams;

  const [
    promotion,
    promotionImage,
    establishment,
  ] = await Promise.all([
    getPromotion(
      promotionId,
    ),

    getPromotionImage(
      promotionId,
    ),

    getEstablishmentForEdit(
      establishmentId,
    ),
  ]);

  if (
    !promotion ||
    !establishment ||
    promotion.establishmentId !==
      establishmentId ||
    !(await canManageEstablishment(establishmentId))
  ) {
    notFound();
  }

  const menus = (await findBusinessMenus(establishmentId)).filter(({ content }) => content !== "empty");

  const currentImageUrl =
    promotionImage
      ? await getPromotionImagePublicUrl(
          promotionImage.storage_path,
        )
      : null;

  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href={`/dashboard/establishments/${establishmentId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden
          />

          Volver al establecimiento
        </Link>

        <header className="mt-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Pencil
                className="size-6"
                aria-hidden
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
                Modificá los datos, la
                vigencia, el estado y la
                imagen de la promoción.
              </p>
            </div>
          </div>
        </header>

        {message ? (
          <div
            role="status"
            className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-800"
          >
            {message}
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="min-w-0">
            <PromotionForm
              action={updatePromotionAction}
              establishmentId={establishmentId}
              menus={menus}
              establishment={{
                name: establishment.name,
                address: establishment.address,
                categoryName:
                  establishment.category.name,
                categorySlug:
                  establishment.category.slug,
              }}
              initialImageUrl={currentImageUrl}
              promotion={promotion}
            />
          </div>

          <aside className="lg:sticky lg:top-6">
            <PromotionImageUpload
              action={
                uploadPromotionImage
              }
              promotionId={
                promotionId
              }
              establishmentId={
                establishmentId
              }
              currentImageUrl={
                currentImageUrl
              }
              currentImageAlt={
                promotionImage?.alt_text ??
                promotion.title
              }
            />
          </aside>
        </div>
      </section>
    </main>
  );
}